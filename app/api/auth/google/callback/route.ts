import { NextRequest, NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { signAccessToken, signRefreshToken, createCookie } from '@/lib/auth';

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.redirect(
        new URL('/login?error=missing_code', request.url)
      );
    }

    // Exchange code for tokens
    const { tokens } = await client.getToken(code);
    
    if (!tokens.id_token) {
      throw new Error('No ID token received');
    }

    // Verify ID token
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    
    if (!payload || !payload.email) {
      throw new Error('Invalid token payload');
    }

    // Connect to database
    await connectDB();

    // Find or create user
    let user = await User.findOne({
      $or: [
        { email: payload.email },
        { provider: 'google', providerId: payload.sub }
      ]
    });

    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim());
    const isAdmin = adminEmails.includes(payload.email);

    if (!user) {
      // Create new user
      user = await User.create({
        name: payload.name || payload.email.split('@')[0],
        email: payload.email,
        provider: 'google',
        providerId: payload.sub,
        avatar: payload.picture,
        emailVerified: !!payload.email_verified,
        role: isAdmin ? 'admin' : 'user'
      });
    } else {
      // Update existing user with Google info
      user.provider = 'google';
      user.providerId = payload.sub;
      user.avatar = payload.picture || user.avatar;
      user.emailVerified = user.emailVerified || !!payload.email_verified;
      await user.save();
    }

    // Generate tokens
    const accessToken = signAccessToken({ id: String(user._id), role: user.role });
    const refreshToken = signRefreshToken({ id: String(user._id) });

    // Create redirect response to dashboard
    const redirectUrl = new URL('/dashboard', request.url);
    const response = NextResponse.redirect(redirectUrl);

    // Set cookies with proper configuration
    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60, // 15 minutes
      path: '/'
    });

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: '/'
    });

    return response;
  } catch (error: any) {
    console.error('Google OAuth callback error:', error);
    return NextResponse.redirect(
      new URL('/login?error=google_auth_failed', request.url)
    );
  }
}
