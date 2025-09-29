import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { hashPassword, generateToken, isValidEmail, isValidPassword } from '../../../../lib/auth-utils';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = request.headers.get('content-type')?.includes('application/json') 
      ? await request.json().catch(() => ({}))
      : {};
      
    const { 
      email, 
      password, 
      confirmPassword, 
      fullName, 
      role, 
      postcode, 
      phone 
    } = body;

  // Test mode (Playwright / local E2E) - bypass DB and return deterministic response
  if (process.env.TEST_MODE === 'true') {
      const token = 'test-token';
      const fakeUser = {
        id: `test-user-${Date.now()}`,
        email,
        name: fullName || 'Test User',
        role: role || 'trader',
        hasProfile: false,
      } as any;
      const response = NextResponse.json({
        ok: true,
        user: fakeUser,
        token,
        message: 'Account created successfully',
      }, { status: 201 });
      response.cookies.set('auth-token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
      return response;
    }

    // Validate required fields
    if (!email || !password || !confirmPassword || !fullName || !role) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
        { status: 400 }
      );
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password
    const passwordValidation = isValidPassword(password);
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: passwordValidation.message },
        { status: 400 }
      );
    }

    // Check password confirmation
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    // Validate role
    if (!['homeowner', 'trader'].includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      );
    }

    // Check if prisma is available
    if (!prisma) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        name: fullName,
        role,
        phone: phone || null,
      }
    });

    // Create trader profile if role is trader
    let traderProfile = null;
    if (role === 'trader') {
      traderProfile = await prisma.traderProfile.create({
        data: {
          userId: user.id,
          trades: '', // Will be filled during onboarding
          bio: '',
          coverageRadiusKm: 10, // Default 10km radius
          serviceAreas: postcode || '',
          verificationStatus: 'unverified',
          badges: '',
        }
      });
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    // Create response with user data
    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        hasProfile: !!traderProfile,
      },
      token,
      message: 'Account created successfully',
    }, { status: 201 });

    // Set HTTP-only cookie for browser auth
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
