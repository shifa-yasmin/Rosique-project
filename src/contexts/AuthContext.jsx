import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { userService } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);
const SESSION_KEY = 'rosique_demo_session';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Hydrate logged-in user from JSON Server using persisted demo session ID
  useEffect(() => {
    const restoreSession = async () => {
      const savedId = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (!savedId) {
        setLoading(false);
        return;
      }
      try {
        const fetchedUser = await userService.getById(savedId);
        if (fetchedUser && fetchedUser.status !== 'inactive') {
          const { password, ...safeUser } = fetchedUser;
          setUser(safeUser);
        } else {
          localStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_KEY);
        }
      } catch {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(
    async (email, password, rememberMe = true) => {
      const users = await userService.getAll({ email: email.trim().toLowerCase() });
      const matched = users.find(
        (u) =>
          u.email.toLowerCase() === email.trim().toLowerCase() &&
          u.password === password
      );
      if (!matched) {
        throw new Error('Invalid email or password.');
      }
      if (matched.status === 'inactive') {
        throw new Error('This account has been deactivated. Please contact concierge.');
      }
      const { password: _, ...safeUser } = matched;
      setUser(safeUser);
      if (rememberMe) {
        localStorage.setItem(SESSION_KEY, safeUser.id);
      } else {
        sessionStorage.setItem(SESSION_KEY, safeUser.id);
      }
      showToast(`Welcome back, ${safeUser.username}`);
      return safeUser;
    },
    [showToast]
  );

  const register = useCallback(
    async ({ username, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await userService.getAll({ email: normalizedEmail });
      if (existing.length > 0) {
        throw new Error('An account with this email already exists.');
      }
      const newUser = {
        id: `u-${Date.now()}`,
        username: username.trim(),
        email: normalizedEmail,
        password, // Demo-only: JSON Server local demonstration
        role: 'user',
        phone: '',
        avatar: '/images/hero-banner.jpg',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      const created = await userService.create(newUser);
      const { password: _, ...safeUser } = created;
      setUser(safeUser);
      localStorage.setItem(SESSION_KEY, safeUser.id);
      showToast('Welcome to ROSIQUE. Your account has been created.');
      return safeUser;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    showToast('You have been signed out.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return null;
      const updated = await userService.update(user.id, updates);
      const { password: _, ...safeUser } = updated;
      setUser(safeUser);
      showToast('Profile details updated.');
      return safeUser;
    },
    [user, showToast]
  );

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!user) return;
      const fullUser = await userService.getById(user.id);
      if (fullUser.password !== currentPassword) {
        throw new Error('Current password is incorrect.');
      }
      await userService.update(user.id, { password: newPassword });
      showToast('Password updated successfully.');
    },
    [user, showToast]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
