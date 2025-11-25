import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { I18nextProvider } from 'react-i18next';
import Toast from 'react-native-toast-message';
import { StatusBar } from 'expo-status-bar';
import i18n, { changeLanguage } from './src/i18n';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import AuthNavigator from './src/navigation/AuthNavigator';
import MainNavigator from './src/navigation/MainNavigator';
import { useAuth } from './src/hooks/useAuth';

// Função helper para extrair parâmetros da URL
const getUrlParams = () => {
  if (typeof window === 'undefined') return { lang: null, theme: null };
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
  return {
    lang: params.get('lang') || hashParams.get('lang'),
    theme: (params.get('theme') || hashParams.get('theme')) as 'light' | 'dark' | null,
  };
};

// Suprimir avisos de depreciação do React Native Web (opcional)
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  const originalWarn = console.warn;
  const originalError = console.error;
  
  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('shadow*') || 
       args[0].includes('pointerEvents') ||
       args[0].includes('useNativeDriver') ||
       args[0].includes('Download the React DevTools') ||
       args[0].includes('style.resizeMode is deprecated') ||
       args[0].includes('style.tintColor is deprecated') ||
       args[0].includes('resizeMode') ||
       args[0].includes('tintColor') ||
       args[0].includes('Image: style.resizeMode') ||
       args[0].includes('Image: style.tintColor'))
    ) {
      return; // Suprimir avisos específicos do React Native Web
    }
    originalWarn(...args);
  };
  
  // Suprimir erros conhecidos do React Native Web
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Cannot record touch end without a touch start') ||
       args[0].includes('favicon.ico'))
    ) {
      return; // Suprimir erros conhecidos do React Native Web
    }
    originalError(...args);
  };
}

const Stack = createStackNavigator();

function AppContent() {
  const { isAuthenticated, loading, user } = useAuth();
  const { theme } = useTheme();
  const navigationRef = React.useRef<any>(null);
  
  // Debug: log authentication state
  React.useEffect(() => {
    console.log('Auth state changed:', { isAuthenticated, loading, hasUser: !!user });
  }, [isAuthenticated, loading, user]);
  
  // Aplicar parâmetros de idioma e tema da URL ao inicializar
  useEffect(() => {
    const params = getUrlParams();
    if (params.lang) {
      changeLanguage(params.lang);
    }
  }, []);

  // Handle URL-based routing for public login and public ticket creation
  useEffect(() => {
    if (typeof window !== 'undefined' && !isAuthenticated && !loading && navigationRef.current) {
      const checkUrl = () => {
        console.log('Checking URL for routing...');
        console.log('pathname:', window.location.pathname);
        console.log('hash:', window.location.hash);
        
        // Check for public login: /login/{code}
        const loginPathMatch = window.location.pathname.match(/\/login\/(\d+)/);
        const loginHashMatch = window.location.hash.match(/\/login\/(\d+)/);
        const loginCode = loginPathMatch?.[1] || loginHashMatch?.[1];
        
        // Check for public ticket creation: /create-ticket/{code}
        const ticketPathMatch = window.location.pathname.match(/\/create-ticket\/(\d+)/);
        const ticketHashMatch = window.location.hash.match(/\/create-ticket\/(\d+)/);
        const ticketCode = ticketPathMatch?.[1] || ticketHashMatch?.[1];
        
        console.log('loginCode:', loginCode);
        console.log('ticketCode:', ticketCode);
        
        if (loginCode && navigationRef.current) {
          console.log('Navigating to PublicLogin with code:', loginCode);
          navigationRef.current.navigate('Auth', {
            screen: 'PublicLogin',
            params: { corporationCode: loginCode },
          });
        } else if (ticketCode && navigationRef.current) {
          console.log('Navigating to PublicCreateTicket with code:', ticketCode);
          navigationRef.current.navigate('Auth', {
            screen: 'PublicCreateTicket',
            params: { corporationCode: ticketCode },
          });
        }
      };
      
      // Small delay to ensure navigation is ready
      const timeoutId = setTimeout(() => {
        checkUrl();
      }, 100);
      
      // Check on mount
      checkUrl();
      
      // Listen for hash changes
      window.addEventListener('hashchange', checkUrl);
      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener('hashchange', checkUrl);
      };
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return null; // Or a loading screen
  }

  // Handle deep linking for public login and public ticket creation
  const linking = {
    prefixes: ['http://172.22.229.33:8081', 'http://172.22.229.33:19006', 'ticketsystem://'],
    config: {
      screens: {
        Auth: {
          screens: {
            PublicLogin: {
              path: 'login/:corporationCode',
              parse: {
                corporationCode: (corporationCode: string) => corporationCode,
              },
            },
            PublicCreateTicket: {
              path: 'create-ticket/:corporationCode',
              parse: {
                corporationCode: (corporationCode: string) => corporationCode,
              },
            },
            Login: 'login',
            Register: 'register',
            ForgotPassword: 'forgot-password',
          },
        },
        Main: {
          screens: {
            Tickets: 'tickets',
            Knowledge: 'knowledge',
            Profile: 'profile',
          },
        },
      },
    },
  };

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function ThemedAppContent() {
  const { theme } = useTheme();
  
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <AppContent />
        <Toast />
      </AuthProvider>
    </PaperProvider>
  );
}

export default function App() {
  // Extrair parâmetros da URL para inicializar tema
  const [initialTheme, setInitialTheme] = useState<'light' | 'dark' | undefined>(() => {
    if (typeof window !== 'undefined') {
      const params = getUrlParams();
      return params.theme || undefined;
    }
    return undefined;
  });

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider initialTheme={initialTheme}>
        <ThemedAppContent />
      </ThemeProvider>
    </I18nextProvider>
  );
}

