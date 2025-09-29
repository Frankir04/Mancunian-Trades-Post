import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';
import { requireAuth, isValidEmail } from '../../../lib/auth-utils';

// GET /api/customers - Get all customers for the logged-in user
export const GET = requireAuth(async (request: NextRequest, user) => {
  try {
    if (!prisma) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const customers = await prisma.customer.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      ok: true,
      customers,
    });
  } catch (error) {
    console.error('Get customers error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    );
  }
});

// POST /api/customers - Create a new customer
export const POST = requireAuth(async (request: NextRequest, user) => {
  try {
    const body = await request.json();
    const { name, address, phoneNumber, email, notes } = body;

    // Validate required fields
    if (!name || !address || !phoneNumber || !email) {
      return NextResponse.json(
        { error: 'Name, address, phone number, and email are required' },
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

    if (!prisma) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    // Check for duplicate customer (same email for this user)
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        userId: user.id,
        email: email.toLowerCase(),
      },
    });

    if (existingCustomer) {
      return NextResponse.json(
        { error: 'A customer with this email already exists' },
        { status: 409 }
      );
    }

    // Create customer
    const customer = await prisma.customer.create({
      data: {
        userId: user.id,
        name: name.trim(),
        address: address.trim(),
        phone: phoneNumber?.trim() || null,
        email: email.toLowerCase().trim(),
        notes: notes?.trim() || null,
      },
    });

    return NextResponse.json({
      ok: true,
      customer,
      message: 'Customer created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Create customer error:', error);
    return NextResponse.json(
      { error: 'Failed to create customer' },
      { status: 500 }
    );
  }
});