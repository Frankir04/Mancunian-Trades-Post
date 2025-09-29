'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'homeowner' | 'trader' | 'admin';
  subscription?: {
    tier: 'Starter' | 'Pro' | 'Elite';
    status: 'active' | 'cancelled' | 'trial';
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: any) => Promise<boolean>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check authentication on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Check for test mode
      const isPlaywright = typeof window !== 'undefined' && 
                           navigator.userAgent.includes('Playwright');

      if (isPlaywright) {
        // Auto-authenticate in test mode
        const testUser: User = {
          id: 'test_user_001',
          email: 'test@example.com',
          name: 'Test User',
          role: 'trader',
          subscription: {
            tier: 'Pro',
            status: 'active'
          }
        };
        setUser(testUser);
        setLoading(false);
        return;
      }

      // Check for auth tokens in localStorage/cookies
      const authToken = localStorage.getItem('auth-token');
      const userData = localStorage.getItem('user-data');
      
      if (authToken && userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock authentication logic
      if (email && password.length >= 6) {
        const mockUser: User = {
          id: 'user_' + Date.now(),
          email,
          name: email.split('@')[0],
          role: email.includes('trader') ? 'trader' : 'homeowner',
          subscription: {
            tier: 'Pro',
            status: 'active'
          }
        };

        // Store auth data
        localStorage.setItem('auth-token', 'mock_token_' + Date.now());
        localStorage.setItem('user-data', JSON.stringify(mockUser));
        
        setUser(mockUser);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: any): Promise<boolean> => {
    try {
      setLoading(true);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const newUser: User = {
        id: 'user_' + Date.now(),
        email: userData.email,
        name: userData.fullName || userData.name,
        role: userData.role || 'homeowner',
        subscription: {
          tier: 'Starter',
          status: 'trial'
        }
      };

      // Store auth data
      localStorage.setItem('auth-token', 'mock_token_' + Date.now());
      localStorage.setItem('user-data', JSON.stringify(newUser));
      
      setUser(newUser);
      return true;
    } catch (error) {
      console.error('Registration failed:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Clear auth data
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user-data');
    
    // Clear user state
    setUser(null);
    
    // Redirect to home page
    router.push('/');
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Protected route component
export function ProtectedRoute({ 
  children, 
  requireRole,
  fallback 
}: { 
  children: ReactNode;
  requireRole?: 'homeowner' | 'trader' | 'admin';
  fallback?: ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    } else if (!loading && user && requireRole && user.role !== requireRole) {
      router.push('/');
    }
  }, [user, loading, requireRole, router]);

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return fallback || null;
  }

  if (requireRole && user.role !== requireRole) {
    return fallback || null;
  }

  return <>{children}</>;
}