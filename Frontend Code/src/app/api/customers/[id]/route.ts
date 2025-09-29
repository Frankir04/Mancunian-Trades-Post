import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';
import { getAuthUser, isValidEmail, JWTPayload } from '../../../../lib/auth-utils';
import { securityMiddleware, addSecurityHeaders, withErrorHandling, schemas, validateInput } from '../../../../lib/security-middleware';

type Params = {
  id: string;
};

// Apply security middleware
const middleware = securityMiddleware({
  requireAuth: true,
  allowedRoles: ['homeowner'],
  rateLimit: { windowMs: 900000, maxRequests: 100 } // 100 requests per 15 minutes
});

// GET /api/customers/[id] - Get a specific customer
export const GET = withErrorHandling(async (request: NextRequest, context: { params: Params }) => {
  // Apply security middleware
  const securityResponse = await middleware(request, context);
  if (securityResponse) return securityResponse;
  const user = getAuthUser(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Please log in to access this resource' },
      { status: 401 }
    );
  }

  try {
    const customerId = context.params.id;
    
    if (!customerId) {
      return NextResponse.json(
        { error: 'Invalid customer ID' },
        { status: 400 }
      );
    }

    if (!prisma) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        userId: user.id, // Ensure user can only access their own customers
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      customer,
    });
    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Get customer error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customer' },
      { status: 500 }
    );
  }
});

// PUT /api/customers/[id] - Update a customer
export const PUT = withErrorHandling(async (request: NextRequest, context: { params: Params }) => {
  // Apply security middleware
  const securityResponse = await middleware(request, context);
  if (securityResponse) return securityResponse;
  const user = getAuthUser(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Please log in to access this resource' },
      { status: 401 }
    );
  }
  try {
    const customerId = context.params.id;
    
    if (!customerId) {
      return NextResponse.json(
        { error: 'Invalid customer ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, address, phoneNumber, email, notes } = body;

    // Validate required fields
    if (!name || !address || !email) {
      return NextResponse.json(
        { error: 'Name, address, and email are required' },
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
        id: customerId,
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
          id: customerId,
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
        id: customerId,
      },
      data: {
        name: name.trim(),
        address: address.trim(),
        phone: phoneNumber?.trim() || null,
        email: email.toLowerCase().trim(),
      },
    });

    const response = NextResponse.json({
      ok: true,
      customer,
      message: 'Customer updated successfully',
    });
    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Update customer error:', error);
    return NextResponse.json(
      { error: 'Failed to update customer' },
      { status: 500 }
    );
  }
});

// DELETE /api/customers/[id] - Delete a customer
export const DELETE = withErrorHandling(async (request: NextRequest, context: { params: Params }) => {
  // Apply security middleware
  const securityResponse = await middleware(request, context);
  if (securityResponse) return securityResponse;
  const user = getAuthUser(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Please log in to access this resource' },
      { status: 401 }
    );
  }
  try {
    const customerId = context.params.id;
    
    if (!customerId) {
      return NextResponse.json(
        { error: 'Invalid customer ID' },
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
        id: customerId,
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
        id: customerId,
      },
    });

    const response = NextResponse.json({
      ok: true,
      message: 'Customer deleted successfully',
    });
    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Delete customer error:', error);
    return NextResponse.json(
      { error: 'Failed to delete customer' },
      { status: 500 }
    );
  }
});