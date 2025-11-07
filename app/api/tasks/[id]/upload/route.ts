import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import connectDB from '@/lib/db';
import Task from '@/models/Task';
import { parseCookies, verifyAccessToken } from '@/lib/auth';
import mongoose from 'mongoose';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const cookies = parseCookies(request.headers.get('cookie'));
    const token = cookies.accessToken;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const decoded = verifyAccessToken(token);

    const { id } = await context.params;

    await connectDB();

    const task = await Task.findById(id);
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Only admin or the assigned user can upload
    if (decoded.role !== 'admin' && task.assignedTo.toString() !== decoded.id) {
      return NextResponse.json(
        { error: 'Forbidden - You can only upload to your own task' },
        { status: 403 }
      );
    }

    // Block uploads if task is already completed
    if (task.status === 'completed') {
      return NextResponse.json(
        { error: 'Task is completed. Uploads are disabled.' },
        { status: 400 }
      );
    }

    const form = await request.formData();
    const files = form.getAll('files');
    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    // Prepare embedded file objects to store inside the Task document
    const newFiles: any[] = [];
    for (const f of files) {
      // @ts-ignore - Next.js File type (Web API)
      const file: File = f as File;
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const filename = file.name || `file-${Date.now()}`;
      const contentType = file.type || 'application/octet-stream';
      const size = buffer.length;
      newFiles.push({
        filename,
        contentType,
        size,
        data: buffer,
        uploadedAt: new Date(),
        uploadedBy: new Types.ObjectId(decoded.id)
      });
    }

    // Try normal mongoose save first with updated schema (replace previous submission)
    try {
      (task.submissionFiles as any) = newFiles;
      task.status = 'submitted' as any;
      await task.save();
    } catch (validationErr) {
      // Fallback: use native driver update to bypass stale schema issues in dev HMR
      const db = mongoose.connection.db as any;
      await db.collection('tasks').updateOne(
        { _id: new Types.ObjectId(id) },
        {
          $set: { status: 'submitted', submissionFiles: newFiles as any[] }
        }
      );
    }

    // Re-read to get updated count (best-effort)
    const updated = await Task.findById(id).select('submissionFiles');
    const count = Array.isArray(updated?.submissionFiles) ? updated!.submissionFiles!.length : undefined;
    return NextResponse.json({ success: true, count }, { status: 200 });
  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}
