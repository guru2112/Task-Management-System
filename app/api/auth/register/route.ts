import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { signAccessToken, signRefreshToken, createCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'user',
      provider: 'local',
      emailVerified: false
    });

    // Generate tokens
    const userId = user._id as any;
    const accessToken = signAccessToken({ id: userId.toString(), role: user.role });
    const refreshToken = signRefreshToken({ id: userId.toString() });

    // Create response
    const response = NextResponse.json(
      {
        message: 'User created successfully',
        user: {
          id: userId,
          name: user.name,
          email: user.email,
          role: user.role
        }
      },
      { status: 201 }
    );

    // Set cookies
    response.headers.append('Set-Cookie', createCookie('accessToken', accessToken, 15 * 60)); // 15 minutes
    response.headers.append('Set-Cookie', createCookie('refreshToken', refreshToken, 30 * 24 * 60 * 60)); // 30 days

    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
