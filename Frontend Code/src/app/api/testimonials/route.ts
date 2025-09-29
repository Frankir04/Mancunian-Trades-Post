import { NextRequest, NextResponse } from 'next/server';

interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: 'homeowner' | 'trader';
  rating: number;
  jobType?: string;
  verified: boolean;
  createdAt: string;
}

// Performance cache
let testimonialsCache: Testimonial[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// In a real application, this would fetch from a database
// For now, return empty array to show the trust indicators instead
const getTestimonials = async (verified: boolean = true, limit: number = 6): Promise<Testimonial[]> => {
  // Check cache first for performance
  const now = Date.now();
  if (testimonialsCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return testimonialsCache.slice(0, limit);
  }

  // Mock data - in production this would be real testimonials from the database
  // Return empty array to ensure only real testimonials are shown
  const testimonials: Testimonial[] = [];
  
  // Update cache
  testimonialsCache = testimonials;
  cacheTimestamp = now;
  
  return testimonials.slice(0, limit);
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const verified = searchParams.get('verified') === 'true';
    const limit = parseInt(searchParams.get('limit') || '6', 10);

    const testimonials = await getTestimonials(verified, limit);

    const response = NextResponse.json({
      success: true,
      testimonials,
      count: testimonials.length,
      cached: testimonialsCache !== null,
      message: testimonials.length === 0 
        ? 'No testimonials available yet. Only verified customer reviews will be displayed.' 
        : 'Testimonials retrieved successfully'
    });

    // Add performance-focused cache headers
    response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=300');
    response.headers.set('CDN-Cache-Control', 'public, max-age=300');
    response.headers.set('Vercel-CDN-Cache-Control', 'public, max-age=300');

    return response;

  } catch (error) {
    console.error('Error fetching testimonials:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch testimonials',
        testimonials: [],
        count: 0
      },
      { 
        status: 500,
        headers: {
          'Cache-Control': 'no-cache'
        }
      }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { quote, author, role, rating, jobType, userId } = body;

    // Validate required fields
    if (!quote || !author || !role || !rating) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Validate role
    if (!['homeowner', 'trader'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Role must be either "homeowner" or "trader"' },
        { status: 400 }
      );
    }

    // In a real application, this would:
    // 1. Verify the user is authenticated
    // 2. Check if user has completed a job (for homeowners) or provided service (for traders)
    // 3. Save to database with pending verification status
    // 4. Send notification to admin for review
    
    const testimonial: Testimonial = {
      id: `temp_${Date.now()}`,
      quote: quote.trim(),
      author: author.trim(),
      role,
      rating,
      jobType: jobType?.trim(),
      verified: false, // Always requires admin verification
      createdAt: new Date().toISOString()
    };

    // TODO: Save to database
    console.log('New testimonial submitted for review:', testimonial);

    return NextResponse.json({
      success: true,
      message: 'Testimonial submitted successfully and is pending verification',
      testimonial: {
        ...testimonial,
        // Don't return full testimonial until verified
        id: testimonial.id
      }
    });

  } catch (error) {
    console.error('Error creating testimonial:', error);
    
    return NextResponse.json(
      { success: false, error: 'Failed to submit testimonial' },
      { status: 500 }
    );
  }
}