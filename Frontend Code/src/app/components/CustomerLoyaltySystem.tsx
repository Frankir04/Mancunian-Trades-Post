'use client';

import { useState, useEffect } from 'react';
import { Users, Gift, Crown, Share2, Star, TrendingUp, Award, Zap } from 'lucide-react';

// Referral System Component
export function ReferralSystem() {
  const [referralCode, setReferralCode] = useState('MANCUNIAN-VIP123');
  const [referralStats, setReferralStats] = useState({
    totalReferred: 12,
    earnings: 480,
    monthlyBonus: 150,
    tier: 'Gold'
  });

  const referralTiers = [
    { name: 'Bronze', min: 0, bonus: '£10', color: '#cd7f32' },
    { name: 'Silver', min: 5, bonus: '£15', color: '#c0c0c0' },
    { name: 'Gold', min: 10, bonus: '£25', color: '#ffd700' },
    { name: 'Platinum', min: 20, bonus: '£40', color: '#e5e4e2' },
    { name: 'Diamond', min: 50, bonus: '£75', color: '#b9f2ff' }
  ];

  const getCurrentTier = () => {
    return referralTiers.reverse().find(tier => referralStats.totalReferred >= tier.min) || referralTiers[0];
  };

  const getNextTier = () => {
    const sortedTiers = [...referralTiers].sort((a, b) => a.min - b.min);
    return sortedTiers.find(tier => referralStats.totalReferred < tier.min);
  };

  const currentTier = getCurrentTier();
  const nextTier = getNextTier();

  return (
    <div className="referral-system">
      <div className="referral-header">
        <Crown className="tier-icon" style={{ color: currentTier.color }} />
        <div>
          <h3>Referral Rewards Program</h3>
          <div className="current-tier" style={{ color: currentTier.color }}>
            {currentTier.name} Member • {currentTier.bonus} per referral
          </div>
        </div>
      </div>

      <div className="referral-stats-grid">
        <div className="referral-stat">
          <Users className="stat-icon" />
          <div className="stat-info">
            <span className="stat-number">{referralStats.totalReferred}</span>
            <span className="stat-label">People Referred</span>
          </div>
        </div>
        <div className="referral-stat">
          <Gift className="stat-icon" />
          <div className="stat-info">
            <span className="stat-number">£{referralStats.earnings}</span>
            <span className="stat-label">Total Earned</span>
          </div>
        </div>
        <div className="referral-stat">
          <TrendingUp className="stat-icon" />
          <div className="stat-info">
            <span className="stat-number">£{referralStats.monthlyBonus}</span>
            <span className="stat-label">This Month</span>
          </div>
        </div>
      </div>

      <div className="tier-progress">
        <div className="progress-header">
          <span>Progress to {nextTier ? nextTier.name : 'Max Level'}</span>
          {nextTier && (
            <span className="progress-remaining">
              {nextTier.min - referralStats.totalReferred} more referrals needed
            </span>
          )}
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ 
              width: nextTier 
                ? `${(referralStats.totalReferred / nextTier.min) * 100}%` 
                : '100%',
              background: currentTier.color
            }}
          ></div>
        </div>
      </div>

      <div className="referral-code-section">
        <label>Your Referral Code:</label>
        <div className="code-display">
          <code>{referralCode}</code>
          <button className="copy-btn" onClick={() => navigator.clipboard.writeText(referralCode)}>
            Copy
          </button>
        </div>
      </div>

      <div className="share-options">
        <h4>Share & Earn:</h4>
        <div className="share-buttons">
          <button className="share-btn whatsapp">
            <Share2 size={16} />
            WhatsApp
          </button>
          <button className="share-btn facebook">
            <Share2 size={16} />
            Facebook
          </button>
          <button className="share-btn twitter">
            <Share2 size={16} />
            Twitter
          </button>
          <button className="share-btn email">
            <Share2 size={16} />
            Email
          </button>
        </div>
      </div>

      <div className="referral-benefits">
        <h4>Referral Benefits:</h4>
        <ul>
          <li>🎁 Both you and your friend get £{currentTier.bonus}</li>
          <li>💰 Unlimited earning potential</li>
          <li>🏆 Tier bonuses and exclusive perks</li>
          <li>⚡ Instant payments to your account</li>
          <li>🎯 Special member-only promotions</li>
        </ul>
      </div>
    </div>
  );
}

// Loyalty Points System
export function LoyaltyPointsWidget() {
  const [points, setPoints] = useState(2450);
  const [availableRewards, setAvailableRewards] = useState([
    { id: 1, name: '£10 Service Credit', points: 1000, type: 'credit', available: true },
    { id: 2, name: 'Priority Support', points: 1500, type: 'service', available: true },
    { id: 3, name: '£25 Service Credit', points: 2500, type: 'credit', available: false },
    { id: 4, name: 'Free Quote Upgrade', points: 800, type: 'service', available: true },
    { id: 5, name: 'VIP Customer Status', points: 5000, type: 'status', available: false }
  ]);

  const pointsHistory = [
    { action: 'Job completed', points: 100, date: '2024-09-20' },
    { action: 'Review submitted', points: 50, date: '2024-09-18' },
    { action: 'Referral bonus', points: 200, date: '2024-09-15' },
    { action: 'Profile completion', points: 75, date: '2024-09-10' }
  ];

  return (
    <div className="loyalty-points-widget">
      <div className="points-header">
        <div className="points-display">
          <Star className="points-icon" />
          <div>
            <div className="points-number">{points.toLocaleString()}</div>
            <div className="points-label">Loyalty Points</div>
          </div>
        </div>
        <div className="next-reward">
          Next reward in <strong>50 points</strong>
        </div>
      </div>

      <div className="earn-points-section">
        <h4>Earn More Points:</h4>
        <div className="earn-options">
          <div className="earn-option">
            <Zap className="earn-icon" />
            <div>
              <div className="earn-action">Complete a job</div>
              <div className="earn-points">+100 points</div>
            </div>
          </div>
          <div className="earn-option">
            <Star className="earn-icon" />
            <div>
              <div className="earn-action">Leave a review</div>
              <div className="earn-points">+50 points</div>
            </div>
          </div>
          <div className="earn-option">
            <Users className="earn-icon" />
            <div>
              <div className="earn-action">Refer a friend</div>
              <div className="earn-points">+200 points</div>
            </div>
          </div>
          <div className="earn-option">
            <Award className="earn-icon" />
            <div>
              <div className="earn-action">Monthly active</div>
              <div className="earn-points">+150 points</div>
            </div>
          </div>
        </div>
      </div>

      <div className="rewards-showcase">
        <h4>Available Rewards:</h4>
        <div className="rewards-grid">
          {availableRewards.slice(0, 3).map(reward => (
            <div 
              key={reward.id} 
              className={`reward-card ${reward.available ? 'available' : 'locked'}`}
            >
              <div className="reward-type">
                {reward.type === 'credit' && '💰'}
                {reward.type === 'service' && '⚡'}
                {reward.type === 'status' && '👑'}
              </div>
              <div className="reward-name">{reward.name}</div>
              <div className="reward-cost">{reward.points.toLocaleString()} points</div>
              <button 
                className={`redeem-btn ${reward.available ? 'active' : 'disabled'}`}
                disabled={!reward.available || points < reward.points}
              >
                {reward.available && points >= reward.points ? 'Redeem' : 'Locked'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="points-history">
        <h4>Recent Activity:</h4>
        <div className="history-list">
          {pointsHistory.slice(0, 3).map((item, index) => (
            <div key={index} className="history-item">
              <div className="history-action">{item.action}</div>
              <div className="history-points">+{item.points}</div>
              <div className="history-date">{new Date(item.date).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
        <button className="view-all-btn">View All Activity</button>
      </div>
    </div>
  );
}

// Social Proof Notifications
export function SocialProofNotifications() {
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Sarah from Didsbury just booked a plumber', time: '2 minutes ago', type: 'booking' },
    { id: 2, text: 'Mike just earned £180 from a completed job', time: '5 minutes ago', type: 'earning' },
    { id: 3, text: '3 new traders joined from Stockport', time: '12 minutes ago', type: 'signup' },
    { id: 4, text: 'James left a 5-star review', time: '18 minutes ago', type: 'review' }
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % notifications.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [notifications.length]);

  const currentNotification = notifications[currentIndex];

  return (
    <div className="social-proof-notifications">
      <div className="notification-display">
        <div className="notification-icon">
          {currentNotification.type === 'booking' && '📋'}
          {currentNotification.type === 'earning' && '💰'}
          {currentNotification.type === 'signup' && '👋'}
          {currentNotification.type === 'review' && '⭐'}
        </div>
        <div className="notification-content">
          <div className="notification-text">{currentNotification.text}</div>
          <div className="notification-time">{currentNotification.time}</div>
        </div>
      </div>
      
      <div className="notification-indicators">
        {notifications.map((_, index) => (
          <div 
            key={index} 
            className={`indicator ${index === currentIndex ? 'active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}

// VIP Customer Program
export function VIPCustomerProgram() {
  const vipBenefits = [
    { icon: '⚡', title: 'Priority Matching', description: 'First access to top-rated traders' },
    { icon: '💰', title: 'Exclusive Discounts', description: '15% off all services' },
    { icon: '🎯', title: 'Dedicated Support', description: 'Direct line to VIP support team' },
    { icon: '🏆', title: 'Quality Guarantee+', description: 'Extended warranty on all work' },
    { icon: '📱', title: 'Mobile Priority', description: 'Faster app response times' },
    { icon: '🎁', title: 'Monthly Perks', description: 'Surprise rewards and bonuses' }
  ];

  return (
    <div className="vip-customer-program">
      <div className="vip-header">
        <Crown className="vip-crown" />
        <div>
          <h3>VIP Customer Program</h3>
          <p>Unlock premium benefits and exclusive perks</p>
        </div>
      </div>

      <div className="vip-benefits-grid">
        {vipBenefits.map((benefit, index) => (
          <div key={index} className="vip-benefit">
            <div className="benefit-icon">{benefit.icon}</div>
            <div className="benefit-content">
              <h4>{benefit.title}</h4>
              <p>{benefit.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="vip-pricing">
        <div className="pricing-header">
          <h4>VIP Membership</h4>
          <div className="price-display">
            <span className="original-price">£29.99</span>
            <span className="sale-price">£14.99/month</span>
          </div>
          <div className="sale-badge">50% OFF Launch Special</div>
        </div>
        
        <div className="vip-features">
          <div className="feature-highlight">
            ✨ <strong>ROI Guarantee:</strong> Save more than the membership cost or get your money back
          </div>
          <div className="feature-highlight">
            🎯 <strong>Average Savings:</strong> VIP members save £180+ per month
          </div>
        </div>

        <button className="vip-signup-btn">
          Start VIP Membership
          <div className="btn-subtitle">First month free</div>
        </button>
      </div>

      <div className="vip-testimonial">
        <div className="testimonial-content">
          "VIP membership paid for itself in the first week. The priority matching got me the best electrician in Manchester, and the discount saved me £85!"
        </div>
        <div className="testimonial-author">— Rachel M., VIP Member since Jan 2024</div>
      </div>
    </div>
  );
}