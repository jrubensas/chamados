import React from 'react';
import { View, StyleSheet, Platform, Linking } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';

interface HtmlRendererProps {
  html: string;
  style?: any;
}

// Tipos de arquivo suportados para preview inline
const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
const SUPPORTED_AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm'];

const getFileTypeFromUrl = (url: string): string => {
  const extension = url.split('.').pop()?.toLowerCase();
  const mimeTypes: { [key: string]: string } = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml',
    'mp4': 'video/mp4',
    'webm': 'video/webm',
    'ogg': 'video/ogg',
    'mov': 'video/quicktime',
    'mp3': 'audio/mpeg',
    'wav': 'audio/wav',
  };
  return mimeTypes[extension || ''] || 'application/octet-stream';
};

const isImageUrl = (url: string): boolean => {
  const fileType = getFileTypeFromUrl(url);
  return SUPPORTED_IMAGE_TYPES.includes(fileType);
};

const isVideoUrl = (url: string): boolean => {
  const fileType = getFileTypeFromUrl(url);
  return SUPPORTED_VIDEO_TYPES.includes(fileType);
};

const isAudioUrl = (url: string): boolean => {
  const fileType = getFileTypeFromUrl(url);
  return SUPPORTED_AUDIO_TYPES.includes(fileType);
};

export default function HtmlRenderer({ html, style }: HtmlRendererProps) {
  const { colors } = useTheme();

  if (Platform.OS === 'web') {
    // Processar HTML para melhorar renderização
    const processedHtml = html
      // Garantir que imagens sejam responsivas
      .replace(/<img([^>]*)>/gi, (match, attrs) => {
        if (!attrs.includes('style=')) {
          return `<img${attrs} style="max-width: 100%; height: auto; display: block; margin: 8px 0; border-radius: 4px;" />`;
        }
        return match;
      })
      // Garantir que vídeos sejam responsivos
      .replace(/<video([^>]*)>/gi, (match, attrs) => {
        if (!attrs.includes('controls')) {
          return `<video${attrs} controls style="max-width: 100%; height: auto; display: block; margin: 8px 0; border-radius: 4px;" />`;
        }
        if (!attrs.includes('style=')) {
          return `<video${attrs} style="max-width: 100%; height: auto; display: block; margin: 8px 0; border-radius: 4px;" />`;
        }
        return match;
      })
      // Garantir que áudios tenham controles
      .replace(/<audio([^>]*)>/gi, (match, attrs) => {
        if (!attrs.includes('controls')) {
          return `<audio${attrs} controls style="width: 100%; display: block; margin: 8px 0;" />`;
        }
        return match;
      });

    return (
      <View style={[styles.container, style]}>
        <div
          dangerouslySetInnerHTML={{ __html: processedHtml }}
          style={{
            color: colors.text,
            fontSize: 14,
            lineHeight: 1.6,
          } as React.CSSProperties}
        />
        <style>{`
          div img {
            max-width: 100%;
            height: auto;
            display: block;
            margin: 8px 0;
            border-radius: 4px;
          }
          div video {
            max-width: 100%;
            height: auto;
            display: block;
            margin: 8px 0;
            border-radius: 4px;
          }
          div audio {
            width: 100%;
            display: block;
            margin: 8px 0;
          }
          div a {
            color: ${colors.primary || '#1976d2'};
            text-decoration: none;
          }
          div a:hover {
            text-decoration: underline;
          }
          div p {
            margin: 8px 0;
          }
          div ul, div ol {
            margin: 8px 0;
            padding-left: 24px;
          }
        `}</style>
      </View>
    );
  }

  // Fallback para mobile - renderizar texto simples
  const textContent = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  
  return (
    <View style={[styles.container, style]}>
      <Text style={{ color: colors.text }}>{textContent}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});


