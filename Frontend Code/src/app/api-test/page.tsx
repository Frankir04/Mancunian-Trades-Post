'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '../../lib/api-client';

export default function ApiTestPage() {
  const [apiStatus, setApiStatus] = useState<'loading' | 'connected' | 'offline'>('loading');
  const [healthData, setHealthData] = useState<any>(null);
  const [authStatus, setAuthStatus] = useState<string>('Checking...');
  const [testResults, setTestResults] = useState<any[]>([]);

  useEffect(() => {
    runApiTests();
  }, []);

  const runApiTests = async () => {
    const results: any[] = [];

    // Test 1: Health Check
    try {
      const health = await apiClient.healthCheck();
      setHealthData(health);
      setApiStatus(health.status === 'healthy' ? 'connected' : 'offline');
      results.push({
        name: 'Backend Health Check',
        status: 'success',
        data: health,
        message: `Backend is ${health.status}`
      });
    } catch (error) {
      setApiStatus('offline');
      results.push({
        name: 'Backend Health Check',
        status: 'error',
        message: 'Backend server not responding'
      });
    }

    // Test 2: Authentication Status
    try {
      if (apiClient.isAuthenticated()) {
        const user = await apiClient.getCurrentUser();
        if (user) {
          setAuthStatus(`Authenticated as ${user.name} (${user.role})`);
          results.push({
            name: 'Authentication Check',
            status: 'success',
            data: user,
            message: 'User authenticated successfully'
          });
        } else {
          setAuthStatus('Token exists but invalid');
          results.push({
            name: 'Authentication Check',
            status: 'warning',
            message: 'Token exists but user data not found'
          });
        }
      } else {
        setAuthStatus('Not authenticated');
        results.push({
          name: 'Authentication Check',
          status: 'info',
          message: 'No authentication token found'
        });
      }
    } catch (error) {
      setAuthStatus('Authentication error');
      results.push({
        name: 'Authentication Check',
        status: 'error',
        message: 'Failed to check authentication'
      });
    }

    // Test 3: Lead Stats (if authenticated)
    if (apiClient.isAuthenticated()) {
      try {
        const stats = await apiClient.getLeadStats();
        results.push({
          name: 'Lead Stats API',
          status: 'success',
          data: stats,
          message: `Retrieved ${stats.leads_this_month} leads this month`
        });
      } catch (error) {
        results.push({
          name: 'Lead Stats API',
          status: 'error',
          message: 'Failed to fetch lead statistics'
        });
      }
    }

    // Test 4: Available Leads (if authenticated)
    if (apiClient.isAuthenticated()) {
      try {
        const leads = await apiClient.getLeads();
        results.push({
          name: 'Available Leads API',
          status: 'success',
          data: leads,
          message: `Found ${Array.isArray(leads) ? leads.length : 0} available leads`
        });
      } catch (error) {
        results.push({
          name: 'Available Leads API',
          status: 'error',
          message: 'Failed to fetch available leads'
        });
      }
    }

    setTestResults(results);
  };

  const testLogin = async () => {
    try {
      const result = await apiClient.login('trader@example.com', 'password');
      if (result.success) {
        alert('✅ Login successful! Refreshing tests...');
        runApiTests();
      } else {
        alert(`❌ Login failed: ${result.error}`);
      }
    } catch (error) {
      alert(`❌ Login error: ${error}`);
    }
  };

  const testLogout = async () => {
    try {
      await apiClient.logout();
      alert('✅ Logout successful! Refreshing tests...');
      runApiTests();
    } catch (error) {
      alert(`❌ Logout error: ${error}`);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '⭕';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return '#22c55e';
      case 'error': return '#ef4444';
      case 'warning': return '#f59e0b';
      case 'info': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{ 
      padding: '2rem', 
      fontFamily: 'system-ui', 
      maxWidth: '1200px', 
      margin: '0 auto',
      background: '#111',
      color: '#fff',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#ffd100', marginBottom: '2rem' }}>
        🧪 API Integration Test Dashboard
      </h1>

      {/* Status Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '1rem', 
        marginBottom: '2rem' 
      }}>
        <div style={{ 
          background: '#222', 
          padding: '1.5rem', 
          borderRadius: '0.5rem',
          border: `2px solid ${apiStatus === 'connected' ? '#22c55e' : '#ef4444'}`
        }}>
          <h2>Backend Status</h2>
          <div style={{ fontSize: '1.5rem', margin: '1rem 0' }}>
            {apiStatus === 'connected' ? '🟢 Connected' : 
             apiStatus === 'offline' ? '🔴 Offline' : '🟡 Loading...'}
          </div>
          {healthData && (
            <pre style={{ fontSize: '0.8rem', overflow: 'auto' }}>
              {JSON.stringify(healthData, null, 2)}
            </pre>
          )}
        </div>

        <div style={{ 
          background: '#222', 
          padding: '1.5rem', 
          borderRadius: '0.5rem',
          border: '2px solid #333'
        }}>
          <h2>Authentication Status</h2>
          <div style={{ fontSize: '1.2rem', margin: '1rem 0' }}>
            {authStatus}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button 
              onClick={testLogin}
              style={{ 
                padding: '0.5rem 1rem', 
                background: '#ffd100', 
                color: '#000', 
                border: 'none', 
                borderRadius: '0.25rem',
                cursor: 'pointer'
              }}
            >
              Test Login
            </button>
            <button 
              onClick={testLogout}
              style={{ 
                padding: '0.5rem 1rem', 
                background: '#666', 
                color: '#fff', 
                border: 'none', 
                borderRadius: '0.25rem',
                cursor: 'pointer'
              }}
            >
              Test Logout
            </button>
          </div>
        </div>
      </div>

      {/* Test Results */}
      <div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem' 
        }}>
          <h2>API Test Results</h2>
          <button 
            onClick={runApiTests}
            style={{ 
              padding: '0.5rem 1rem', 
              background: '#0ea5e9', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '0.25rem',
              cursor: 'pointer'
            }}
          >
            Refresh Tests
          </button>
        </div>

        {testResults.map((test, index) => (
          <div 
            key={index}
            style={{ 
              background: '#222', 
              padding: '1.5rem', 
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              border: `2px solid ${getStatusColor(test.status)}`
            }}
          >
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              marginBottom: '1rem'
            }}>
              <span style={{ fontSize: '1.5rem' }}>
                {getStatusIcon(test.status)}
              </span>
              <h3 style={{ margin: 0, color: getStatusColor(test.status) }}>
                {test.name}
              </h3>
            </div>
            
            <p style={{ margin: '0.5rem 0' }}>{test.message}</p>
            
            {test.data && (
              <details style={{ marginTop: '1rem' }}>
                <summary style={{ cursor: 'pointer', color: '#ffd100' }}>
                  View Response Data
                </summary>
                <pre style={{ 
                  background: '#000', 
                  padding: '1rem', 
                  borderRadius: '0.25rem',
                  overflow: 'auto',
                  fontSize: '0.8rem',
                  marginTop: '0.5rem'
                }}>
                  {JSON.stringify(test.data, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
      </div>

      {/* Integration Status Summary */}
      <div style={{ 
        background: '#1a4d5f', 
        padding: '2rem', 
        borderRadius: '0.5rem',
        marginTop: '2rem',
        border: '2px solid #0ea5e9'
      }}>
        <h2 style={{ color: '#0ea5e9', marginTop: 0 }}>
          🔗 Backend Integration Status
        </h2>
        <ul style={{ lineHeight: '1.6' }}>
          <li>✅ <strong>API Client Created:</strong> Real backend communication layer implemented</li>
          <li>✅ <strong>Authentication System:</strong> Login/logout with JWT token handling</li>
          <li>✅ <strong>Navigation Integration:</strong> Context-aware navigation with real auth</li>
          <li>✅ <strong>Dashboard Integration:</strong> Real API calls with fallback to mock data</li>
          <li>⚠️ <strong>Database:</strong> Currently using in-memory database (development mode)</li>
          <li>🔄 <strong>Real-time Features:</strong> WebSocket infrastructure ready, needs connection</li>
        </ul>
        
        <div style={{ 
          background: '#0f3444', 
          padding: '1rem', 
          borderRadius: '0.25rem',
          marginTop: '1rem'
        }}>
          <strong>Next Steps:</strong>
          <ol>
            <li>Deploy persistent PostgreSQL database</li>
            <li>Connect WebSocket notifications</li>
            <li>Add file upload backend integration</li>
            <li>Implement payment webhook handlers</li>
          </ol>
        </div>
      </div>
    </div>
  );
}