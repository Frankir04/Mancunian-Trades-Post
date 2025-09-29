'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  userName: string;
  jobType: string;
  createdAt: string;
  verified: boolean;
}

export default function TestimonialsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews?limit=6');
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={star <= rating ? '#FFD700' : 'none'}
            color="#FFD700"
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2>What Our Customers Say</h2>
            <p>Loading customer reviews...</p>
          </div>
          <div className="reviews-grid">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="review-skeleton">
                <div className="skeleton-header"></div>
                <div className="skeleton-content"></div>
                <div className="skeleton-footer"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return (
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2>What Our Customers Say</h2>
            <p>Be the first to leave a review and help others find great tradespeople!</p>
          </div>
          
          <div className="no-reviews-placeholder">
            <div className="placeholder-card">
              <div className="placeholder-icon">💬</div>
              <h3>No Reviews Yet</h3>
              <p>
                Once customers start using our platform and completing jobs, 
                their authentic reviews will appear here. We believe in genuine 
                feedback from real customers.
              </p>
              <div className="placeholder-features">
                <div className="feature">✓ Only real customer reviews</div>
                <div className="feature">✓ Verified job completions</div>
                <div className="feature">✓ No fake testimonials</div>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .testimonials-section {
            padding: 80px 0;
            background: #0f0f0f;
          }

          .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
          }

          .section-header {
            text-align: center;
            margin-bottom: 64px;
          }

          .section-header h2 {
            font-size: 2.5rem;
            font-weight: 700;
            color: #FFD700;
            margin-bottom: 16px;
          }

          .section-header p {
            font-size: 1.25rem;
            color: #B8860B;
          }

          .no-reviews-placeholder {
            display: flex;
            justify-content: center;
          }

          .placeholder-card {
            background: #1a1a1a;
            border-radius: 16px;
            padding: 48px 32px;
            text-align: center;
            max-width: 500px;
            box-shadow: 0 4px 6px rgba(255, 215, 0, 0.1);
            border: 1px solid #333333;
          }

          .placeholder-icon {
            font-size: 4rem;
            margin-bottom: 24px;
          }

          .placeholder-card h3 {
            font-size: 1.5rem;
            font-weight: 600;
            color: #FFD700;
            margin-bottom: 16px;
          }

          .placeholder-card p {
            color: #B8860B;
            line-height: 1.6;
            margin-bottom: 32px;
          }

          .placeholder-features {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .feature {
            color: #FFD700;
            font-weight: 500;
          }
        `}</style>
      </section>
    );
  }

  return (
    <section className="testimonials-section scroll-reveal">
      <div className="container">
        <div className="section-header animate-fade-in-up">
          <h2 className="gradient-text">What Our Customers Say</h2>
          <p>Real reviews from verified customers</p>
        </div>
        
        <div className="reviews-grid">
          {reviews.map((review, index) => (
            <div 
              key={review.id} 
              className={`review-card hover-lift glass animate-scale-in`}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="review-header">
                <div className="reviewer-info">
                  <span className="reviewer-name">{review.userName}</span>
                  {review.verified && (
                    <span className="verified-badge gradient-manchester">Verified</span>
                  )}
                </div>
                {renderStars(review.rating)}
              </div>
              
              <div className="review-content">
                <h4 className="review-title">{review.title}</h4>
                <p className="review-text">{review.content}</p>
              </div>
              
              <div className="review-footer">
                {review.jobType && (
                  <span className="job-type glass">{review.jobType}</span>
                )}
                <span className="review-date">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              {/* Subtle glow effect */}
              <div className="card-glow"></div>
            </div>
          ))}
        </div>
        
        {reviews.length > 0 && (
          <div className="testimonials-footer">
            <p>All reviews are from verified customers who completed jobs through our platform.</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .testimonials-section {
          padding: 80px 0;
          background: #0f0f0f;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .section-header {
          text-align: center;
          margin-bottom: 64px;
        }

        .section-header h2 {
          font-size: 2.5rem;
          font-weight: 700;
          color: #FFD700;
          margin-bottom: 16px;
        }

        .section-header p {
          font-size: 1.25rem;
          color: #B8860B;
        }

        .reviews-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 32px;
          margin-bottom: 48px;
        }

        .review-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 20px;
          padding: 32px 24px;
          box-shadow: var(--shadow-lg), var(--shadow-glow);
          border: 1px solid rgba(255, 215, 0, 0.15);
          backdrop-filter: blur(12px);
          position: relative;
          overflow: hidden;
          transition: all var(--duration-normal) var(--ease-out);
        }

        .review-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--gradient-primary);
          transform: scaleX(0);
          transition: transform var(--duration-normal) var(--ease-out);
        }

        .review-card:hover::before {
          transform: scaleX(1);
        }

        .card-glow {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255, 215, 0, 0.05) 0%, transparent 70%);
          opacity: 0;
          transition: opacity var(--duration-slow) var(--ease-out);
          pointer-events: none;
        }

        .review-card:hover .card-glow {
          opacity: 1;
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .reviewer-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .reviewer-name {
          font-weight: 600;
          color: #FFD700;
        }

        .verified-badge {
          background: #32CD32;
          color: #000;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .star-rating {
          display: flex;
          gap: 2px;
        }

        .review-content {
          margin-bottom: 20px;
        }

        .review-title {
          font-size: 1.1rem;
          font-weight: 600;
          color: #FFD700;
          margin: 0 0 8px 0;
        }

        .review-text {
          color: #B8860B;
          line-height: 1.6;
          margin: 0;
        }

        .review-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          color: #B8860B;
        }

        .job-type {
          background: #2a2a2a;
          padding: 4px 12px;
          border-radius: 16px;
          color: #FFD700;
        }

        .testimonials-footer {
          text-align: center;
          padding-top: 32px;
          border-top: 1px solid #333333;
        }

        .testimonials-footer p {
          color: #B8860B;
          font-size: 0.9rem;
          margin: 0;
        }

        .review-skeleton {
          background: white;
          border-radius: 16px;
          padding: 32px 24px;
          animation: pulse 2s infinite;
        }

        .skeleton-header,
        .skeleton-content,
        .skeleton-footer {
          background: #f5f5f5;
          border-radius: 4px;
          margin-bottom: 16px;
        }

        .skeleton-header {
          height: 20px;
          width: 60%;
        }

        .skeleton-content {
          height: 60px;
          width: 100%;
        }

        .skeleton-footer {
          height: 16px;
          width: 40%;
          margin-bottom: 0;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        @media (max-width: 768px) {
          .testimonials-section {
            padding: 60px 0;
          }

          .section-header h2 {
            font-size: 2rem;
          }

          .reviews-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .placeholder-card {
            padding: 32px 24px;
          }

          .review-footer {
            flex-direction: column;
            gap: 8px;
            align-items: flex-start;
          }
        }
      `}</style>
    </section>
  );
}