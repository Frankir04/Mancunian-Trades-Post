'use client';

import { useNotificationSocket } from '../lib/use-notification-socket';
import type { JobNotification } from '../lib/use-notification-socket';

export default function WebSocketStatus() {
  const {
    isConnected,
    connectionStatus,
    notifications,
    connectionCount,
    clearNotifications,
    requestNotificationPermission
  } = useNotificationSocket();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return '#22c55e';
      case 'connecting': return '#f59e0b';
      case 'error': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return '🟢';
      case 'connecting': return '🟡';
      case 'error': return '🔴';
      default: return '⚫';
    }
  };

  const handleRequestNotifications = async () => {
    const permission = await requestNotificationPermission();
    if (permission === 'granted') {
      alert('✅ Browser notifications enabled!');
    } else {
      alert('❌ Browser notifications denied');
    }
  };

  return (
    <div style={{
      background: '#1f2937',
      padding: '1rem',
      borderRadius: '0.5rem',
      border: `2px solid ${getStatusColor(connectionStatus)}`,
      marginBottom: '1rem'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.5rem'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <span style={{ fontSize: '1.2rem' }}>
            {getStatusIcon(connectionStatus)}
          </span>
          <span style={{
            color: getStatusColor(connectionStatus),
            fontWeight: 'bold',
            textTransform: 'capitalize'
          }}>
            {connectionStatus}
          </span>
        </div>
        
        <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
          Live Job Alerts
        </div>
      </div>

      {isConnected && (
        <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '0.5rem' }}>
          ✨ You'll receive instant notifications when new jobs are posted
        </div>
      )}

      {!isConnected && connectionStatus !== 'connecting' && (
        <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '0.5rem' }}>
          ⚠️ Real-time notifications unavailable
        </div>
      )}

      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginTop: '0.5rem',
        flexWrap: 'wrap'
      }}>
        <div style={{
          background: '#374151',
          padding: '0.25rem 0.5rem',
          borderRadius: '0.25rem',
          fontSize: '0.7rem'
        }}>
          Connections: {connectionCount}
        </div>
        
        <div style={{
          background: '#374151',
          padding: '0.25rem 0.5rem',
          borderRadius: '0.25rem',
          fontSize: '0.7rem'
        }}>
          Notifications: {notifications.length}
        </div>

        {Notification.permission !== 'granted' && (
          <button
            onClick={handleRequestNotifications}
            style={{
              background: '#ffd100',
              color: '#000',
              padding: '0.25rem 0.5rem',
              borderRadius: '0.25rem',
              fontSize: '0.7rem',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Enable Notifications
          </button>
        )}

        {notifications.length > 0 && (
          <button
            onClick={clearNotifications}
            style={{
              background: '#ef4444',
              color: '#fff',
              padding: '0.25rem 0.5rem',
              borderRadius: '0.25rem',
              fontSize: '0.7rem',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Clear ({notifications.length})
          </button>
        )}
      </div>

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            Recent Job Alerts:
          </div>
          <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
            {notifications.slice(0, 3).map((notification: JobNotification, index: number) => (
              <div
                key={notification.job_id}
                style={{
                  background: '#374151',
                  padding: '0.5rem',
                  borderRadius: '0.25rem',
                  marginBottom: '0.25rem',
                  cursor: 'pointer',
                  fontSize: '0.7rem'
                }}
                onClick={() => window.location.href = `/jobs/${notification.job_id}`}
              >
                <div style={{ fontWeight: 'bold', color: '#ffd100' }}>
                  {notification.area} • {notification.category}
                </div>
                <div style={{ marginTop: '0.25rem' }}>
                  {notification.title}
                </div>
                <div style={{ marginTop: '0.25rem', opacity: 0.7 }}>
                  {new Date(notification.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}