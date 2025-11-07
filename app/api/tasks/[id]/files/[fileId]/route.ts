import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Task from '@/models/Task';
import { parseCookies, verifyAccessToken } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string; fileId: string }> }
) {
  try {
    const cookies = parseCookies(request.headers.get('cookie'));
    const token = cookies.accessToken;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const decoded = verifyAccessToken(token);

    const { id, fileId } = await context.params;
    await connectDB();

    const task = await Task.findById(id);
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Permission: admin or the assigned user
    if (decoded.role !== 'admin' && task.assignedTo.toString() !== decoded.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

  const file: any = (task.submissionFiles || []).find((f: any) => typeof f === 'object' && f._id?.toString() === fileId);
    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const headers = new Headers();
    headers.set('Content-Type', file.contentType || 'application/octet-stream');
    headers.set('Content-Disposition', `inline; filename="${encodeURIComponent(file.filename)}"`);
  const dataLen = file?.data ? (Buffer.isBuffer(file.data) ? file.data.length : Buffer.from(file.data).length) : 0;
  headers.set('Content-Length', String(file.size || dataLen || 0));

  const bodyBuf: Buffer = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data);
  // Convert to ArrayBuffer for Response
  const ab = bodyBuf.buffer.slice(bodyBuf.byteOffset, bodyBuf.byteOffset + bodyBuf.byteLength) as ArrayBuffer;
  return new Response(ab, { status: 200, headers });
  } catch (err: any) {
    console.error('Download embedded file error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
