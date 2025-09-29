'use client'

import { useState, useEffect, useCallback } from 'react';
import { Star, Trash2, Flag } from 'lucide-react';

interface Review {
  id: string;
  userId: string;
  traderId: string;
  jobId: string;
  rating: number;
  title: string;
  content: string;
  userName: string;
  traderName: string;
  jobType: string;
  createdAt: string;
  verified: boolean;
}

interface ReviewFormData {
  rating: number;
  title: string;
  content: string;
  jobId: string;
  traderId: string;
}

export default function ReviewSystem({ traderId, jobId, currentUserId }: {
  traderId?: string;
  jobId?: string;
  currentUserId?: string;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [formData, setFormData] = useState<ReviewFormData>({
    rating: 5,
    title: '',
    content: '',
    jobId: jobId || '',
    traderId: traderId || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/reviews?traderId=${traderId}`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  }, [traderId]);

  // Load reviews
  useEffect(() => {
    if (traderId) {
      loadReviews();
    }
  }, [traderId, loadReviews]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.rating || !formData.title || !formData.content) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userId: currentUserId
        }),
      });

      if (response.ok) {
        const newReview = await response.json();
        setReviews(prev => [newReview, ...prev]);
        setFormData({
          rating: 5,
          title: '',
          content: '',
          jobId: jobId || '',
          traderId: traderId || ''
        });
        setShowReviewForm(false);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to submit review');
      }
    } catch (err) {
      setError('Failed to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setReviews(prev => prev.filter(review => review.id !== reviewId));
      } else {
        alert('Failed to delete review');
      }
    } catch (err) {
      alert('Failed to delete review');
    }
  };

  const reportReview = async (reviewId: string) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}/report`, {
        method: 'POST',
      });

      if (response.ok) {
        alert('Review reported. Thank you for helping maintain quality standards.');
      } else {
        alert('Failed to report review');
      }
    } catch (err) {
      alert('Failed to report review');
    }
  };

  const renderStars = (rating: number, interactive: boolean = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${star <= rating ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
            onClick={() => interactive && onRatingChange && onRatingChange(star)}
            disabled={!interactive}
          >
            <Star size={20} fill={star <= rating ? '#FFD700' : 'none'} color="#FFD700" />
          </button>
        ))}
      </div>
    );
  };

  const averageRating = reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  return (
    <div className="review-system">
      <div className="review-header">
        <h2>Customer Reviews</h2>
        {reviews.length > 0 && (
          <div className="rating-summary">
            {renderStars(Math.round(averageRating))}
            <span className="rating-text">
              {averageRating.toFixed(1)} out of 5 ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
            </span>
          </div>
        )}
        
        {jobId && currentUserId && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowReviewForm(true)}
          >
            Write a Review
          </button>
        )}
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <div className="review-form-overlay">
          <div className="review-form-container">
            <form onSubmit={submitReview} className="review-form">
              <h3>Write Your Review</h3>
              
              {error && <div className="error-message">{error}</div>}
              
              <div className="form-group">
                <label>Rating</label>
                {renderStars(formData.rating, true, (rating) => 
                  setFormData(prev => ({ ...prev, rating }))
                )}
              </div>

              <div className="form-group">
                <label htmlFor="review-title">Review Title</label>
                <input
                  id="review-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Summarize your experience..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="review-content">Your Review</label>
                <textarea
                  id="review-content"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Tell others about your experience with this tradesperson..."
                  rows={5}
                  required
                />
              </div>

              <div className="form-buttons">
                <button type="button" onClick={() => setShowReviewForm(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="reviews-list">
        {loading && reviews.length === 0 ? (
          <div className="loading-message">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to leave a review!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <div className="review-meta">
                  <div className="reviewer-info">
                    <span className="reviewer-name">{review.userName}</span>
                    {review.verified && <span className="verified-badge">Verified Customer</span>}
                  </div>
                  {renderStars(review.rating)}
                </div>
                
                <div className="review-actions">
                  <span className="review-date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                  
                  {review.userId === currentUserId ? (
                    <button
                      onClick={() => deleteReview(review.id)}
                      className="action-btn delete-btn"
                      title="Delete your review"
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => reportReview(review.id)}
                      className="action-btn report-btn"
                      title="Report inappropriate content"
                    >
                      <Flag size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div className="review-content">
                <h4 className="review-title">{review.title}</h4>
                <p className="review-text">{review.content}</p>
                {review.jobType && (
                  <span className="job-type-tag">Job: {review.jobType}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .review-system {
          max-width: 800px;
          margin: 0 auto;
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .review-header h2 {
          color: #1a1a1a;
          font-size: 1.8rem;
          font-weight: 600;
          margin: 0;
        }

        .rating-summary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .rating-text {
          color: #666;
          font-size: 0.9rem;
        }

        .star-rating {
          display: flex;
          gap: 2px;
        }

        .star {
          background: none;
          border: none;
          padding: 2px;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .star.interactive:hover {
          transform: scale(1.1);
        }

        .star:disabled {
          cursor: default;
        }

        .review-form-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .review-form-container {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .review-form h3 {
          margin-top: 0;
          color: #1a1a1a;
          font-size: 1.5rem;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #1a1a1a;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e5e5e5;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.3s;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #FFD700;
        }

        .form-buttons {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-primary {
          background: #1a1a1a;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #000;
          transform: translateY(-1px);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: transparent;
          color: #1a1a1a;
          border: 2px solid #e5e5e5;
        }

        .btn-secondary:hover {
          border-color: #1a1a1a;
        }

        .reviews-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .review-card {
          background: white;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          padding: 1.5rem;
          transition: box-shadow 0.3s;
        }

        .review-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .review-meta {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .reviewer-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .reviewer-name {
          font-weight: 600;
          color: #1a1a1a;
        }

        .verified-badge {
          background: #059669;
          color: white;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .review-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .review-date {
          color: #666;
          font-size: 0.9rem;
        }

        .action-btn {
          background: none;
          border: none;
          padding: 0.5rem;
          border-radius: 6px;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .delete-btn:hover {
          background: #fef2f2;
          color: #dc2626;
        }

        .report-btn:hover {
          background: #fef3c7;
          color: #d97706;
        }

        .review-title {
          font-size: 1.1rem;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 0.5rem 0;
        }

        .review-text {
          color: #666;
          line-height: 1.6;
          margin: 0 0 1rem 0;
        }

        .job-type-tag {
          background: #f5f5f5;
          color: #666;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
        }

        .loading-message,
        .no-reviews {
          text-align: center;
          padding: 2rem;
          color: #666;
        }

        .error-message {
          background: #fef2f2;
          color: #dc2626;
          padding: 0.75rem;
          border-radius: 6px;
          margin-bottom: 1rem;
        }

        @media (max-width: 768px) {
          .review-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .review-form-container {
            margin: 1rem;
            padding: 1.5rem;
          }

          .form-buttons {
            flex-direction: column;
          }

          .review-header {
            flex-direction: column;
            gap: 0.5rem;
          }

          .review-actions {
            flex-direction: column;
            align-items: flex-end;
          }
        }
      `}</style>
    </div>
  );
}