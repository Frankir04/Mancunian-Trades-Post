'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  MapPin, 
  Calendar, 
  DollarSign, 
  AlertTriangle, 
  User,
  ArrowLeft,
  Clock,
  Tag,
  CheckCircle,
  MessageSquare
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  area: string;
  budget?: number;
  urgency: string;
  status: string;
  created_at: string;
  homeowner_id: string;
  requirements: string[];
}

export default function JobDetailsPage() {
  const rawParams = useParams();
  const jobId = (rawParams && (rawParams as any).jobId) ? String((rawParams as any).jobId) : '';
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const fetchJobDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock job details for now - replace with real API call
      const mockJobs: { [key: string]: Job } = {
        'test_job_123': {
          id: 'test_job_123',
          title: 'Emergency Plumbing Repair',
          description: 'Burst pipe in kitchen needs immediate attention. Water is currently shut off to prevent further damage. Need experienced plumber ASAP to assess and repair.',
          category: 'Plumbing',
          area: 'Salford',
          budget: 200,
          urgency: 'high',
          status: 'open',
          created_at: new Date().toISOString(),
          homeowner_id: 'homeowner_001',
          requirements: ['Licensed plumber', 'Available immediately', 'Own tools and materials']
        }
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      const mockJob = mockJobs[jobId];
      if (mockJob) {
        setJob(mockJob);
      } else {
        setError('Job not found');
      }

    } catch (err) {
      console.error('Error fetching job:', err);
      setError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (!jobId) {
      setError('Invalid job identifier');
      setLoading(false);
      return;
    }
    fetchJobDetails();
  }, [jobId, fetchJobDetails]);

  const handleApply = async () => {
    try {
      setApplying(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('✅ Application submitted successfully! The homeowner will be notified.');
      
    } catch (err) {
      alert('❌ Failed to submit application. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'normal': return '#3b82f6';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return '🚨';
      case 'high': return '⚠️';
      case 'normal': return 'ℹ️';
      case 'low': return '📝';
      default: return '📋';
    }
  };

  if (loading) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        minHeight: '50vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <div>Loading job details...</div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        minHeight: '50vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>❌</div>
          <div style={{ color: '#ef4444', marginBottom: '1rem' }}>
            {error || 'Job not found'}
          </div>
          <Link 
            href="/trader/dashboard"
            style={{
              color: '#ffd100',
              textDecoration: 'none',
              fontWeight: 'bold'
            }}
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '2rem',
      maxWidth: '800px',
      margin: '0 auto',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      background: '#111',
      color: '#fff',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <Link 
          href="/trader/dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#ffd100',
            textDecoration: 'none',
            marginBottom: '1rem'
          }}
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>

        <div style={{
          background: '#1f2937',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          border: '2px solid #374151'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: '1rem'
          }}>
            <div>
              <h1 style={{ margin: 0, marginBottom: '0.5rem', color: '#fff' }}>
                {job.title}
              </h1>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                fontSize: '0.9rem',
                color: '#9ca3af'
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MapPin size={16} />
                  {job.area}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Tag size={16} />
                  {job.category}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={16} />
                  {new Date(job.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: getUrgencyColor(job.urgency),
              background: `${getUrgencyColor(job.urgency)}20`,
              padding: '0.5rem 1rem',
              borderRadius: '0.25rem',
              fontSize: '0.9rem',
              fontWeight: 'bold'
            }}>
              <span>{getUrgencyIcon(job.urgency)}</span>
              {job.urgency.toUpperCase()}
            </div>
          </div>

          {job.budget && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#22c55e',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              <DollarSign size={20} />
              £{job.budget}
            </div>
          )}
        </div>
      </div>

      {/* Job Description */}
      <div style={{
        background: '#1f2937',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        marginBottom: '2rem',
        border: '2px solid #374151'
      }}>
        <h2 style={{ margin: '0 0 1rem 0', color: '#ffd100' }}>Job Description</h2>
        <p style={{ lineHeight: '1.6', margin: 0, color: '#e5e7eb' }}>
          {job.description}
        </p>
      </div>

      {/* Requirements */}
      {job.requirements.length > 0 && (
        <div style={{
          background: '#1f2937',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '2rem',
          border: '2px solid #374151'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#ffd100' }}>Requirements</h3>
          <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
            {job.requirements.map((req, index) => (
              <li key={index} style={{ marginBottom: '0.5rem', color: '#e5e7eb' }}>
                {req}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{
        background: '#1f2937',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        border: '2px solid #374151',
        textAlign: 'center'
      }}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            color: '#22c55e',
            marginBottom: '0.5rem'
          }}>
            <CheckCircle size={20} />
            <span style={{ fontWeight: 'bold' }}>Job is currently OPEN</span>
          </div>
          <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.9rem' }}>
            Apply now to be considered for this job
          </p>
        </div>

        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={handleApply}
            disabled={applying}
            style={{
              background: applying ? '#6b7280' : '#ffd100',
              color: '#000',
              padding: '0.75rem 2rem',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              cursor: applying ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            {applying ? (
              <>⏳ Applying...</>
            ) : (
              <>
                <CheckCircle size={20} />
                Apply for This Job
              </>
            )}
          </button>

          <button
            style={{
              background: 'transparent',
              color: '#9ca3af',
              padding: '0.75rem 2rem',
              border: '2px solid #374151',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <MessageSquare size={20} />
            Contact Homeowner
          </button>
        </div>
      </div>

      {/* Job Alert Notice */}
      <div style={{
        background: '#0f3444',
        padding: '1rem',
        borderRadius: '0.5rem',
        marginTop: '2rem',
        border: '2px solid #0ea5e9',
        textAlign: 'center'
      }}>
        <div style={{ color: '#0ea5e9', marginBottom: '0.5rem' }}>
          🔔 <strong>Real-time Job Alert</strong>
        </div>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1' }}>
          You received this job notification instantly via WebSocket connection.
          Stay logged in to receive more live job alerts!
        </p>
      </div>
    </div>
  );
}