import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  is_superuser?: boolean;
  is_staff?: boolean;
  corporations?: Array<{
    id: number;
    corporation: number;
    corporation_name: string;
    corporation_code: number;
    is_admin: boolean;
    is_active: boolean;
    role: string;
  }>;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string, corporationCode: number) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: any) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const corporationCode = await AsyncStorage.getItem('corporation_code');
      
      if (token && corporationCode) {
        const response = await api.get('/auth/profile/');
        setUser(response.data);
      }
    } catch (error) {
      await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'corporation_code']);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string, corporationCode: number) => {
    try {
      console.log('AuthContext.login - Iniciando requisição...', { email, corporationCode });
      
      const response = await api.post('/auth/login/', {
        email,
        password,
        corporation_code: corporationCode,
      });
      
      console.log('AuthContext.login - Resposta recebida:', response.status, response.data);
      
      const { user: userData, tokens, corporation } = response.data;
      
      console.log('AuthContext.login - Salvando tokens e dados do usuário...');
      await AsyncStorage.setItem('access_token', tokens.access);
      await AsyncStorage.setItem('refresh_token', tokens.refresh);
      await AsyncStorage.setItem('corporation_code', corporation.code.toString());
      
      console.log('AuthContext.login - Definindo usuário no estado...');
      setUser(userData);
      console.log('AuthContext.login - Login bem-sucedido! User:', userData);
    } catch (error: any) {
      console.error('AuthContext.login - ERRO:', error);
      console.error('AuthContext.login - Erro response:', error.response);
      console.error('AuthContext.login - Erro message:', error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      // Ignore errors
    } finally {
      await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'corporation_code']);
      setUser(null);
    }
  };

  const register = async (data: any) => {
    const response = await api.post('/auth/register/', data);
    
    const { user: userData, tokens, corporation } = response.data;
    
    await AsyncStorage.setItem('access_token', tokens.access);
    await AsyncStorage.setItem('refresh_token', tokens.refresh);
    
    // Corporation code is required for login, get it from user's corporations
    if (corporation?.code) {
      await AsyncStorage.setItem('corporation_code', corporation.code.toString());
    } else if (userData?.corporations && userData.corporations.length > 0) {
      // Fallback: get from user's corporations
      await AsyncStorage.setItem('corporation_code', userData.corporations[0].corporation_code.toString());
    }
    
    setUser(userData);
  };

  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/profile/');
      setUser(response.data);
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
    register,
    refreshUser,
  };
  
  // Debug: log when auth state changes
  useEffect(() => {
    console.log('AuthContext state updated:', { 
      hasUser: !!user, 
      isAuthenticated: !!user, 
      loading,
      userId: user?.id 
    });
  }, [user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

