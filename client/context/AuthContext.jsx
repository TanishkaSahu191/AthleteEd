'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser, registerUser, googleLoginUser, getAuthMe } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Load and verify session on initial mount / page refresh
  useEffect(() => {
    let isMounted = true;

    async function initializeSession() {
      if (typeof window === 'undefined') return;

      const savedToken = localStorage.getItem('athleteed_token');
      const savedUser = localStorage.getItem('athleteed_user');

      if (!savedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      // Populate fast optimistic user state from localStorage
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          // ignore corrupted local json
        }
      }
      setToken(savedToken);

      // Verify and re-hydrate user profile from backend
      try {
        const response = await getAuthMe(savedToken);
        if (isMounted && response?.success && response.user) {
          setUser(response.user);
          localStorage.setItem('athleteed_user', JSON.stringify(response.user));
          if (response.token) {
            setToken(response.token);
            localStorage.setItem('athleteed_token', response.token);
          }
        }
      } catch (err) {
        console.warn('Stored session verification failed:', err.message);
        // If token is invalid or expired, clear corrupted credentials
        if (isMounted) {
          localStorage.removeItem('athleteed_token');
          localStorage.removeItem('athleteed_user');
          setUser(null);
          setToken(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    initializeSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Login handler
  const login = async (email, password) => {
    const data = await loginUser(email, password);
    if (data?.token && data?.user) {
      localStorage.setItem('athleteed_token', data.token);
      localStorage.setItem('athleteed_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data;
    }
    throw new Error(data?.message || 'Authentication failed');
  };

  // Sign up handler (always enforces student default on backend; supports object or positional args)
  const signup = async (nameOrPayload, emailArg, passwordArg) => {
    const payload =
      typeof nameOrPayload === 'object' && nameOrPayload !== null
        ? {
            name: nameOrPayload.name,
            email: nameOrPayload.email,
            password: nameOrPayload.password
          }
        : { name: nameOrPayload, email: emailArg, password: passwordArg };

    const data = await registerUser(payload);
    if (data?.token && data?.user) {
      localStorage.setItem('athleteed_token', data.token);
      localStorage.setItem('athleteed_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data;
    }
    throw new Error(data?.message || 'Registration failed');
  };

  // Google Sign-In handler
  const loginWithGoogle = async (credential) => {
    const data = await googleLoginUser(credential);
    if (data?.token && data?.user) {
      localStorage.setItem('athleteed_token', data.token);
      localStorage.setItem('athleteed_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data;
    }
    throw new Error(data?.message || 'Google Sign-In failed');
  };

  // Logout handler
  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('athleteed_token');
      localStorage.removeItem('athleteed_user');
    }
    setUser(null);
    setToken(null);
    router.push('/login');
  }, [router]);

  // Refresh profile & token from live server DB
  const refreshUser = async () => {
    const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('athleteed_token') : null);
    if (!activeToken) return;
    try {
      const response = await getAuthMe(activeToken);
      if (response?.user) {
        setUser(response.user);
        localStorage.setItem('athleteed_user', JSON.stringify(response.user));
        if (response.token) {
          setToken(response.token);
          localStorage.setItem('athleteed_token', response.token);
        }
      }
    } catch (e) {
      console.warn('Failed to refresh user profile');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        signup,
        register: signup,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
