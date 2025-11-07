import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { token, password } = await request.json();

    console.log('Reset password attempt:', {
      hasToken: !!token,
      tokenLength: token?.length,
      hasPassword: !!password,
      passwordLength: password?.length
    });

    if (!token || !password) {
      console.log('Missing token or password');
      return NextResponse.json(
        { error: 'Token and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      console.log('Password too short');
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Hash the token to compare with stored hash
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    console.log('Looking for user with hashed token:', hashedToken.substring(0, 16) + '...');

    // Find user with valid token and not expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      console.log('No user found with valid token. Checking if token exists but expired...');
      
      // Check if token exists but is expired
      const expiredUser = await User.findOne({
        resetPasswordToken: hashedToken
      });
      
      if (expiredUser) {
        console.log('Token found but expired. Expiry:', expiredUser.resetPasswordExpires);
        return NextResponse.json(
          { error: 'Reset token has expired. Please request a new password reset.' },
          { status: 400 }
        );
      }
      
      console.log('Token not found in database');
      return NextResponse.json(
        { error: 'Invalid reset token. Please request a new password reset.' },
        { status: 400 }
      );
    }

    console.log('User found, updating password...');

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Update password and clear reset token fields
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    console.log('Password reset successful for user:', user.email);

    return NextResponse.json({
      message: 'Password has been reset successfully'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
