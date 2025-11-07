import { NextRequest, NextResponse } from 'next/server';
import { parseCookies, verifyAccessToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Admin from '@/models/Admin';

// GET current user info
export async function GET(request: NextRequest) {
  try {
    // Prefer NextRequest cookies API; fallback to header parsing for robustness
    const headerCookies = parseCookies(request.headers.get('cookie'));
    const token = request.cookies.get('accessToken')?.value || headerCookies.accessToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

  const decoded = verifyAccessToken(token);
    
    // Connect to database and fetch full user details
    await connectDB();
    
    // Try to find user by ID in Users collection first, then Admins
  const userDoc = await User.findById(decoded.id).select('-password').lean();
  const adminDoc = userDoc ? null : await Admin.findById(decoded.id).select('-password').lean();

    if (!userDoc && !adminDoc) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const unified = {
      id: (userDoc?._id || adminDoc!._id).toString(),
      name: userDoc?.name || adminDoc?.name,
      email: userDoc?.email || adminDoc?.email,
      role: (userDoc?.role as 'user' | 'admin') || 'admin',
      provider: (userDoc as any)?.provider || 'local',
      avatar: userDoc?.avatar || adminDoc?.avatar,
      emailVerified: (userDoc as any)?.emailVerified ?? false,
      createdAt: (userDoc?.createdAt || adminDoc?.createdAt) as any
    };

    const response = NextResponse.json(
      { success: true, user: unified },
      { status: 200 }
    );
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error: any) {
    console.error('Auth check error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

