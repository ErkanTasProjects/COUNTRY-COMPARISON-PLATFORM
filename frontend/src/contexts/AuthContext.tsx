import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface User {
  firstName: string;
  lastName: string;
  email: string;
  xp: number;
  level: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  addXp: (amount: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Generate a guest user from localStorage or create new
    let savedXp = 0;
    let savedLevel = 1;
    const storedXp = localStorage.getItem('guest_xp');
    const storedLevel = localStorage.getItem('guest_level');
    
    if (storedXp) savedXp = parseInt(storedXp, 10);
    if (storedLevel) savedLevel = parseInt(storedLevel, 10);

    const guestUser: User = {
      firstName: 'Misafir',
      lastName: 'Oyuncu',
      email: 'guest@countrycompare.com',
      xp: savedXp,
      level: savedLevel
    };

    setUser(guestUser);
    setIsLoading(false);
  }, []);

  const login = async () => {};
  const logout = () => {};
  const refreshUser = async () => {};

  const addXp = async (amount: number) => {
    if (!user) return;
    
    const newXp = user.xp + amount;
    const newLevel = Math.floor(newXp / 100) + 1; // 100 XP per level

    localStorage.setItem('guest_xp', newXp.toString());
    localStorage.setItem('guest_level', newLevel.toString());

    setUser({ ...user, xp: newXp, level: newLevel });
  };

  const value = {
    user,
    isAuthenticated: true, // Always true for offline mode
    isLoading,
    login,
    logout,
    refreshUser,
    addXp
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
