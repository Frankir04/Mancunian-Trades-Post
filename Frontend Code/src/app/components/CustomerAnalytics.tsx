'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Clock, Users, BarChart3, PieChart, Calendar, Target, Award, Zap } from 'lucide-react';

// Customer Analytics Dashboard
export function CustomerAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState('3months');
  const [analytics, setAnalytics] = useState({
    totalSaved: 1250,
    jobsCompleted: 8,
    avgResponseTime: 2.3,
    satisfactionRate: 98,
    referralEarnings: 480,
    loyaltyPoints: 2450
  });

  const savingsBreakdown = [
    { category: 'Competitive Pricing', amount: 680, percentage: 54.4 },
    { category: 'No Middleman Fees', amount: 320, percentage: 25.6 },
    { category: 'Efficiency Bonus', amount: 150, percentage: 12.0 },
    { category: 'Referral Credits', amount: 100, percentage: 8.0 }
  ];

  const monthlyData = [
    { month: 'Jun', savings: 180, jobs: 2 },
    { month: 'Jul', savings: 320, jobs: 2 },
    { month: 'Aug', savings: 450, jobs: 3 },
    { month: 'Sep', savings: 300, jobs: 1 }
  ];

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h3>📊 Your Savings Analytics</h3>
        <div className="timeframe-selector">
          <button 
            className={timeframe === '1month' ? 'active' : ''}
            onClick={() => setTimeframe('1month')}
          >
            1 Month
          </button>
          <button 
            className={timeframe === '3months' ? 'active' : ''}
            onClick={() => setTimeframe('3months')}
          >
            3 Months
          </button>
          <button 
            className={timeframe === '1year' ? 'active' : ''}
            onClick={() => setTimeframe('1year')}
          >
            1 Year
          </button>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card primary">
          <div className="card-header">
            <DollarSign className="card-icon" />
            <h4>Total Saved</h4>
          </div>
          <div className="card-value">£{analytics.totalSaved.toLocaleString()}</div>
          <div className="card-trend positive">↗ 23% vs last period</div>
        </div>

        <div className="analytics-card">
          <div className="card-header">
            <Target className="card-icon" />
            <h4>Jobs Completed</h4>
          </div>
          <div className="card-value">{analytics.jobsCompleted}</div>
          <div className="card-trend positive">↗ 2 this month</div>
        </div>

        <div className="analytics-card">
          <div className="card-header">
            <Clock className="card-icon" />
            <h4>Avg Response Time</h4>
          </div>
          <div className="card-value">{analytics.avgResponseTime}h</div>
          <div className="card-trend positive">↗ 40% faster</div>
        </div>

        <div className="analytics-card">
          <div className="card-header">
            <Award className="card-icon" />
            <h4>Satisfaction Rate</h4>
          </div>
          <div className="card-value">{analytics.satisfactionRate}%</div>
          <div className="card-trend positive">↗ Above average</div>
        </div>
      </div>

      <div className="savings-breakdown">
        <h4>💰 Where You're Saving Money</h4>
        <div className="breakdown-chart">
          {savingsBreakdown.map((item, index) => (
            <div key={index} className="breakdown-item">
              <div className="breakdown-info">
                <span className="category-name">{item.category}</span>
                <span className="category-amount">£{item.amount}</span>
              </div>
              <div className="breakdown-bar">
                <div 
                  className="breakdown-fill" 
                  style={{ width: `${item.percentage}%` }}
                ></div>
              </div>
              <span className="breakdown-percentage">{item.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="monthly-trends">
        <h4>📈 Monthly Savings Trend</h4>
        <div className="trend-chart">
          {monthlyData.map((data, index) => (
            <div key={index} className="trend-bar-container">
              <div className="trend-bar">
                <div 
                  className="trend-fill" 
                  style={{ height: `${(data.savings / 500) * 100}%` }}
                ></div>
              </div>
              <div className="trend-data">
                <div className="trend-amount">£{data.savings}</div>
                <div className="trend-jobs">{data.jobs} jobs</div>
                <div className="trend-month">{data.month}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="roi-calculator">
        <h4>🎯 ROI Calculator</h4>
        <div className="roi-stats">
          <div className="roi-stat">
            <span className="roi-label">Platform Investment</span>
            <span className="roi-value">£0</span>
          </div>
          <div className="roi-stat">
            <span className="roi-label">Total Savings</span>
            <span className="roi-value">£{analytics.totalSaved}</span>
          </div>
          <div className="roi-stat highlight">
            <span className="roi-label">Your ROI</span>
            <span className="roi-value">∞%</span>
          </div>
        </div>
      </div>

      <div className="benchmark-comparison">
        <h4>🏆 How You Compare</h4>
        <div className="benchmark-items">
          <div className="benchmark-item">
            <div className="benchmark-metric">
              <span className="metric-name">Savings vs Traditional</span>
              <span className="metric-performance">+47%</span>
            </div>
            <div className="benchmark-bar">
              <div className="benchmark-fill" style={{ width: '75%' }}></div>
            </div>
          </div>
          
          <div className="benchmark-item">
            <div className="benchmark-metric">
              <span className="metric-name">Response Speed</span>
              <span className="metric-performance">Top 15%</span>
            </div>
            <div className="benchmark-bar">
              <div className="benchmark-fill" style={{ width: '85%' }}></div>
            </div>
          </div>
          
          <div className="benchmark-item">
            <div className="benchmark-metric">
              <span className="metric-name">Job Success Rate</span>
              <span className="metric-performance">Top 10%</span>
            </div>
            <div className="benchmark-bar">
              <div className="benchmark-fill" style={{ width: '90%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Smart Budget Planner
export function SmartBudgetPlanner() {
  const [budgetGoal, setBudgetGoal] = useState(2000);
  const [currentSpend, setCurrentSpend] = useState(650);
  const [projectedSavings, setProjectedSavings] = useState(580);

  const budgetCategories = [
    { name: 'Plumbing', allocated: 400, spent: 180, projected: 220 },
    { name: 'Electrical', allocated: 600, spent: 470, projected: 130 },
    { name: 'Building', allocated: 800, spent: 0, projected: 150 },
    { name: 'Emergency Fund', allocated: 200, spent: 0, projected: 80 }
  ];

  const remainingBudget = budgetGoal - currentSpend;
  const savingsPercent = (projectedSavings / budgetGoal) * 100;

  return (
    <div className="budget-planner">
      <div className="budget-header">
        <h3>💰 Smart Budget Planner</h3>
        <p>AI-powered budget optimization for home improvements</p>
      </div>

      <div className="budget-overview">
        <div className="budget-circle">
          <div className="budget-spent">
            <span className="spent-amount">£{currentSpend}</span>
            <span className="spent-label">Spent</span>
          </div>
          <div className="budget-remaining">
            <span className="remaining-amount">£{remainingBudget}</span>
            <span className="remaining-label">Remaining</span>
          </div>
          <div className="budget-savings">
            <span className="savings-amount">£{projectedSavings}</span>
            <span className="savings-label">Projected Savings</span>
          </div>
        </div>

        <div className="budget-insights">
          <div className="insight-item">
            <Zap className="insight-icon" />
            <div>
              <h5>Spending Efficiency</h5>
              <p>You're {savingsPercent.toFixed(0)}% more efficient than average</p>
            </div>
          </div>
          
          <div className="insight-item">
            <TrendingUp className="insight-icon" />
            <div>
              <h5>Smart Recommendation</h5>
              <p>Consider bundling electrical work for 15% additional savings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="budget-categories">
        <h4>Budget Breakdown</h4>
        {budgetCategories.map((category, index) => {
          const usedPercent = (category.spent / category.allocated) * 100;
          const remainingAmount = category.allocated - category.spent;
          
          return (
            <div key={index} className="budget-category">
              <div className="category-header">
                <span className="category-name">{category.name}</span>
                <span className="category-amounts">
                  £{category.spent} / £{category.allocated}
                </span>
              </div>
              
              <div className="category-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-used" 
                    style={{ width: `${Math.min(usedPercent, 100)}%` }}
                  ></div>
                </div>
                <span className="progress-percentage">{usedPercent.toFixed(0)}%</span>
              </div>
              
              <div className="category-details">
                <span className="remaining">£{remainingAmount} remaining</span>
                <span className="projected-savings">Est. savings: £{category.projected}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="budget-recommendations">
        <h4>💡 AI Recommendations</h4>
        <div className="recommendation-cards">
          <div className="rec-card priority-high">
            <div className="rec-priority">High Priority</div>
            <h5>Emergency Plumbing Reserve</h5>
            <p>Allocate £200 for winter pipe protection. 3x cheaper than emergency repairs.</p>
            <button className="apply-rec-btn">Apply Suggestion</button>
          </div>
          
          <div className="rec-card priority-medium">
            <div className="rec-priority">Medium Priority</div>
            <h5>Bulk Service Booking</h5>
            <p>Bundle electrical and heating services for 18% multi-trade discount.</p>
            <button className="apply-rec-btn">Apply Suggestion</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ROI Tracker
export function ROITracker() {
  const [investments, setInvestments] = useState([
    {
      id: 1,
      name: 'Kitchen Renovation',
      invested: 3200,
      currentValue: 4800,
      roi: 50,
      status: 'completed',
      completedDate: '2024-08-15'
    },
    {
      id: 2,
      name: 'Bathroom Upgrade',
      invested: 1800,
      currentValue: 2340,
      roi: 30,
      status: 'in-progress',
      completedDate: null
    },
    {
      id: 3,
      name: 'Heating System',
      invested: 2400,
      currentValue: 2880,
      roi: 20,
      status: 'completed',
      completedDate: '2024-07-22'
    }
  ]);

  const totalInvested = investments.reduce((sum, inv) => sum + inv.invested, 0);
  const totalCurrentValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const overallROI = ((totalCurrentValue - totalInvested) / totalInvested) * 100;

  return (
    <div className="roi-tracker">
      <div className="roi-header">
        <h3>📈 Home Investment ROI Tracker</h3>
        <p>Track the return on your home improvement investments</p>
      </div>

      <div className="roi-summary">
        <div className="roi-overview">
          <div className="roi-metric">
            <span className="metric-label">Total Invested</span>
            <span className="metric-value">£{totalInvested.toLocaleString()}</span>
          </div>
          <div className="roi-metric">
            <span className="metric-label">Current Value</span>
            <span className="metric-value">£{totalCurrentValue.toLocaleString()}</span>
          </div>
          <div className="roi-metric highlight">
            <span className="metric-label">Overall ROI</span>
            <span className="metric-value">+{overallROI.toFixed(1)}%</span>
          </div>
          <div className="roi-metric">
            <span className="metric-label">Total Gain</span>
            <span className="metric-value">£{(totalCurrentValue - totalInvested).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="investment-list">
        <h4>Investment Portfolio</h4>
        {investments.map(investment => (
          <div key={investment.id} className="investment-card">
            <div className="investment-header">
              <h5>{investment.name}</h5>
              <div className={`status-badge ${investment.status}`}>
                {investment.status === 'completed' ? 'Completed' : 'In Progress'}
              </div>
            </div>
            
            <div className="investment-metrics">
              <div className="metric">
                <span className="metric-name">Invested</span>
                <span className="metric-val">£{investment.invested.toLocaleString()}</span>
              </div>
              <div className="metric">
                <span className="metric-name">Current Value</span>
                <span className="metric-val">£{investment.currentValue.toLocaleString()}</span>
              </div>
              <div className="metric highlight">
                <span className="metric-name">ROI</span>
                <span className="metric-val">+{investment.roi}%</span>
              </div>
            </div>

            <div className="roi-progress-bar">
              <div 
                className="roi-fill" 
                style={{ width: `${Math.min(investment.roi, 100)}%` }}
              ></div>
            </div>

            {investment.completedDate && (
              <div className="completion-date">
                Completed: {new Date(investment.completedDate).toLocaleDateString()}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="roi-projections">
        <h4>🔮 Future Projections</h4>
        <div className="projection-cards">
          <div className="projection-card">
            <h5>12 Month Outlook</h5>
            <div className="projection-value">+15.2%</div>
            <p>Expected additional value increase based on market trends</p>
          </div>
          
          <div className="projection-card">
            <h5>Recommended Next Investment</h5>
            <div className="projection-value">Garden Landscaping</div>
            <p>Projected 25% ROI based on your property type and location</p>
          </div>
        </div>
      </div>
    </div>
  );
}