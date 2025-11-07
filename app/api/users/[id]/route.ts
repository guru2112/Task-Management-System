import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Admin from '@/models/Admin';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
    }

    await connectDB();

    // Try user first then admin
    const userDoc = await User.findById(id).select('-password').lean();
    const adminDoc = userDoc ? null : await Admin.findById(id).select('-password').lean();

    if (!userDoc && !adminDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const unified = {
      id: (userDoc?._id || adminDoc!._id).toString(),
      name: userDoc?.name || adminDoc?.name,
      email: userDoc?.email || adminDoc?.email,
      role: (userDoc?.role as 'user' | 'admin') || 'admin',
      provider: (userDoc as any)?.provider || 'local',
      avatar: userDoc?.avatar || adminDoc?.avatar,
      emailVerified: (userDoc as any)?.emailVerified ?? false,
      createdAt: userDoc?.createdAt || adminDoc?.createdAt
    };

    return NextResponse.json({ success: true, user: unified }, { status: 200 });
  } catch (error: any) {
    console.error('GET /api/users/[id] error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
