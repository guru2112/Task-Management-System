import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Admin from '@/models/Admin';
import { signAccessToken, signRefreshToken, createCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // First check if user is an admin
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
    
    if (admin) {
      // Admin found - verify password
      const isPasswordValid = await bcrypt.compare(password, admin.password);
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Invalid credentials' },
          { status: 401 }
        );
      }

      // Generate tokens for admin
      const accessToken = signAccessToken({ id: String(admin._id), role: 'admin' });
      const refreshToken = signRefreshToken({ id: String(admin._id) });

      // Create response with token
      const response = NextResponse.json(
        {
          message: 'Admin login successful',
          user: {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: 'admin',
            avatar: admin.avatar
          },
          token: accessToken
        },
        { status: 200 }
      );

      // Set cookies
      response.headers.append('Set-Cookie', createCookie('accessToken', accessToken, 15 * 60));
      response.headers.append('Set-Cookie', createCookie('refreshToken', refreshToken, 30 * 24 * 60 * 60));

      return response;
    }

    // If not admin, check regular users collection
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if user registered with Google
    if (user.provider === 'google') {
      return NextResponse.json(
        { error: 'This account uses Google sign-in. Please use "Continue with Google"' },
        { status: 400 }
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Generate tokens
    const accessToken = signAccessToken({ id: String(user._id), role: user.role });
    const refreshToken = signRefreshToken({ id: String(user._id) });

    // Create response
    const response = NextResponse.json(

      {
        message: 'Login successful',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar
        },
        token: accessToken
      },
      { status: 200 }
    );

    // Set cookies
    response.headers.append('Set-Cookie', createCookie('accessToken', accessToken, 15 * 60)); // 15 minutes
    response.headers.append('Set-Cookie', createCookie('refreshToken', refreshToken, 30 * 24 * 60 * 60)); // 30 days

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
