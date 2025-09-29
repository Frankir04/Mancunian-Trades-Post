import { useEffect, useRef, useState, useCallback } from 'react';
import ReconnectingWebSocket from 'reconnecting-websocket';
import { useQueryClient } from '@tanstack/react-query';

interface WebSocketOptions {
  url: string;
  reconnectInterval?: number;
  maxRetries?: number;
  onMessage?: (data: any) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

interface WebSocketState {
  isConnected: boolean;
  lastMessage: any;
  error: Error | null;
}

export function useWebSocket({
  url,
  reconnectInterval = 1000,
  maxRetries = 5,
  onMessage,
  onConnect,
  onDisconnect,
  onError,
}: WebSocketOptions) {
  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    lastMessage: null,
    error: null,
  });

  const wsRef = useRef<ReconnectingWebSocket | null>(null);
  const queryClient = useQueryClient();
  const retryCount = useRef(0);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    wsRef.current = new ReconnectingWebSocket(url, [], {
      maxRetries,
      minReconnectionDelay: reconnectInterval,
      maxReconnectionDelay: reconnectInterval * 5,
      reconnectionDelayGrowFactor: 1.3,
    });

    wsRef.current.addEventListener('open', () => {
      setState(prev => ({ ...prev, isConnected: true, error: null }));
      retryCount.current = 0;
      onConnect?.();
    });

    wsRef.current.addEventListener('close', () => {
      setState(prev => ({ ...prev, isConnected: false }));
      onDisconnect?.();
    });

    wsRef.current.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        setState(prev => ({ ...prev, lastMessage: data }));
        
        // Update cached data based on message type
        if (data.type === 'QUOTE_UPDATE') {
          queryClient.invalidateQueries({ queryKey: ['quotes'] });
        } else if (data.type === 'NEW_LEAD') {
          queryClient.invalidateQueries({ queryKey: ['leads'] });
          // Show notification
          if (Notification.permission === 'granted') {
            new Notification('New Lead Available', {
              body: data.message,
              icon: '/favicon.ico'
            });
          }
        }
        
        onMessage?.(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    wsRef.current.addEventListener('error', (error) => {
      const wsError = new Error(error.message || 'WebSocket error');
      setState(prev => ({ ...prev, error: wsError }));
      retryCount.current++;
      onError?.(wsError);
    });
  }, [url, maxRetries, reconnectInterval, onMessage, onConnect, onDisconnect, onError, queryClient]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
  }, []);

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket is not connected');
    }
  }, []);

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return {
    ...state,
    send,
    connect,
    disconnect,
  };
}

// Example usage:
/*
function RealTimeComponent() {
  const { isConnected, lastMessage, error, send } = useWebSocket({
    url: 'ws://localhost:8000/ws',
    onMessage: (data) => {
      console.log('Received:', data);
    },
    onConnect: () => {
      console.log('Connected!');
    },
    onDisconnect: () => {
      console.log('Disconnected!');
    },
    onError: (error) => {
      console.error('WebSocket error:', error);
    },
  });

  return (
    <div>
      <div>Status: {isConnected ? 'Connected' : 'Disconnected'}</div>
      {error && <div>Error: {error.message}</div>}
      {lastMessage && <div>Last message: {JSON.stringify(lastMessage)}</div>}
      <button onClick={() => send({ type: 'ping' })}>Send Ping</button>
    </div>
  );
}
*/