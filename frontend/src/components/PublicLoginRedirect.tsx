import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';

/**
 * Component to handle public login URLs
 * Detects corporation code from URL and redirects to PublicLogin screen
 */
export default function PublicLoginRedirect() {
  const navigation = useNavigation();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Check if URL matches public login pattern
      const pathMatch = window.location.pathname.match(/\/login\/(\d+)/);
      const hashMatch = window.location.hash.match(/\/login\/(\d+)/);
      
      const code = pathMatch?.[1] || hashMatch?.[1];
      
      if (code) {
        // Navigate to public login with corporation code
        (navigation as any).navigate('Auth', {
          screen: 'PublicLogin',
          params: { corporationCode: code },
        });
      }
    }
  }, [navigation]);

  return null;
}


