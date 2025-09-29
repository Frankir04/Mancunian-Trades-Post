import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';
import { getAuthUser, isValidEmail } from '../../../../lib/auth-utils';

// GET /api/customers/[id] - Get a specific customer
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const user = getAuthUser(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Please log in to access this resource' },
      { status: 401 }
    );
  }

  try {
    if (!prisma) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const customer = await prisma.customer.findFirst({
      where: {
        id: params.id,
        userId: user.id, // Ensure user can only access their own customers
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      customer,
    });
  } catch (error) {
    console.error('Get customer error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customer' },
      { status: 500 }
    );
  }
}

// PUT /api/customers/[id] - Update a customer
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const user = getAuthUser(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Please log in to access this resource' },
      { status: 401 }
    );
  }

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

    // Check if customer exists and belongs to user
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    });

    if (!existingCustomer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    // Check for duplicate email (excluding current customer)
    const duplicateCustomer = await prisma.customer.findFirst({
      where: {
        userId: user.id,
        email: email.toLowerCase(),
        NOT: {
          id: params.id,
        },
      },
    });

    if (duplicateCustomer) {
      return NextResponse.json(
        { error: 'A customer with this email already exists' },
        { status: 409 }
      );
    }

    // Update customer
    const customer = await prisma.customer.update({
      where: {
        id: params.id,
      },
      data: {
        name: name.trim(),
        address: address.trim(),
        phone: phoneNumber.trim(),
        email: email.toLowerCase().trim(),
        // notes: notes?.trim() || null,  // Notes field temporarily disabled
      },
    });

    return NextResponse.json({
      ok: true,
      customer,
      message: 'Customer updated successfully',
    });
  } catch (error) {
    console.error('Update customer error:', error);
    return NextResponse.json(
      { error: 'Failed to update customer' },
      { status: 500 }
    );
  }
}

// DELETE /api/customers/[id] - Delete a customer
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const user = getAuthUser(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Please log in to access this resource' },
      { status: 401 }
    );
  }

  try {
    if (!prisma) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    // Check if customer exists and belongs to user
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    });

    if (!existingCustomer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    // Delete customer
    await prisma.customer.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json({
      ok: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    return NextResponse.json(
      { error: 'Failed to delete customer' },
      { status: 500 }
    );
  }
}