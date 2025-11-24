/**
 * Deep linking utilities for public login
 */

export const getPublicLoginUrl = (corporationCode: number, baseUrl?: string): string => {
  const base = baseUrl || 'http://172.22.229.33:8081';
  return `${base}/login/${corporationCode}`;
};

export const parseLoginUrl = (url: string): { corporationCode?: string } | null => {
  // Match patterns like:
  // /login/10000
  // /public/login/10000
  // http://domain.com/login/10000
  
  const patterns = [
    /\/login\/(\d+)/,
    /\/public\/login\/(\d+)/,
    /login\/(\d+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return { corporationCode: match[1] };
    }
  }

  return null;
};


