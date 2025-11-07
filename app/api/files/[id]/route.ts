import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import mongoose, { Types } from 'mongoose';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid file id' }, { status: 400 });
    }

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db as any, {
      bucketName: 'task_submission'
    });

    // Try to read file document to get metadata
    const files = await bucket.find({ _id: new Types.ObjectId(id) }).toArray();
    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }
    const file = files[0] as any;
    const contentType = file?.metadata?.contentType || 'application/octet-stream';
    const filename = file?.metadata?.originalName || file?.filename || 'download';

    const downloadStream = bucket.openDownloadStream(new Types.ObjectId(id));
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      downloadStream
        .on('data', (chunk) => chunks.push(chunk))
        .on('error', reject)
        .on('end', () => resolve());
    });
    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${encodeURIComponent(filename)}"`,
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  } catch (err: any) {
    console.error('File download error:', err);
    return NextResponse.json({ error: err.message || 'Download failed' }, { status: 500 });
  }
}
