import React, { useRef, useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { IconButton, Menu, Divider, TextInput as RNTextInput, ActivityIndicator, Dialog, Button, Portal } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  onFileUpload?: (file: File) => Promise<string>;
  disabled?: boolean;
}

// Tipos de arquivo suportados para preview inline
const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff'];
const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
const SUPPORTED_AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/aac', 'audio/flac'];

// Cores predefinidas com nomes amigáveis
const TEXT_COLORS = [
  { hex: '#000000', name: 'Preto' },
  { hex: '#FFFFFF', name: 'Branco' },
  { hex: '#FF0000', name: 'Vermelho' },
  { hex: '#00FF00', name: 'Verde' },
  { hex: '#0000FF', name: 'Azul' },
  { hex: '#FFFF00', name: 'Amarelo' },
  { hex: '#FF00FF', name: 'Magenta' },
  { hex: '#00FFFF', name: 'Ciano' },
  { hex: '#FFA500', name: 'Laranja' },
  { hex: '#800080', name: 'Roxo' },
  { hex: '#FFC0CB', name: 'Rosa' },
  { hex: '#A52A2A', name: 'Marrom' },
  { hex: '#808080', name: 'Cinza' },
  { hex: '#008000', name: 'Verde Escuro' },
  { hex: '#000080', name: 'Azul Escuro' },
  { hex: '#800000', name: 'Vermelho Escuro' },
];

const HIGHLIGHT_COLORS = [
  { hex: '#FFFF00', name: 'Amarelo' },
  { hex: '#FFE4B5', name: 'Bege' },
  { hex: '#FFB6C1', name: 'Rosa Claro' },
  { hex: '#98FB98', name: 'Verde Claro' },
  { hex: '#87CEEB', name: 'Azul Claro' },
  { hex: '#DDA0DD', name: 'Lavanda' },
  { hex: '#F0E68C', name: 'Caqui' },
  { hex: '#FFA07A', name: 'Salmão' },
  { hex: '#20B2AA', name: 'Verde Água' },
  { hex: '#FF6347', name: 'Tomate' },
  { hex: '#9370DB', name: 'Roxo Médio' },
  { hex: '#3CB371', name: 'Verde Médio' },
  { hex: '#FFD700', name: 'Dourado' },
  { hex: '#FF69B4', name: 'Rosa Quente' },
  { hex: '#00CED1', name: 'Turquesa' },
  { hex: '#FF1493', name: 'Rosa Profundo' },
];

const FONT_SIZES = [
  { label: 'Pequeno', value: '12px' },
  { label: 'Normal', value: '14px' },
  { label: 'Médio', value: '16px' },
  { label: 'Grande', value: '18px' },
  { label: 'Muito Grande', value: '24px' },
  { label: 'Enorme', value: '32px' },
];

// Componente para gerenciar menu de cores customizado
const ColorMenuPortal = ({
  visible,
  onDismiss,
  colors,
  onSelect,
  anchorRef,
  menuId,
}: {
  visible: boolean;
  onDismiss: () => void;
  colors: typeof TEXT_COLORS | typeof HIGHLIGHT_COLORS;
  onSelect: (hex: string) => void;
  anchorRef: React.RefObject<HTMLElement>;
  menuId: string;
}) => {
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    if (visible && anchorRef.current) {
      const anchor = anchorRef.current;
      const rect = anchor.getBoundingClientRect();
      
      // Criar ou atualizar menu
      let menu = document.getElementById(menuId);
      if (!menu) {
        menu = document.createElement('div');
        menu.id = menuId;
        menu.style.position = 'fixed';
        menu.style.zIndex = '10000';
        menu.style.backgroundColor = 'white';
        menu.style.border = '1px solid #ccc';
        menu.style.borderRadius = '4px';
        menu.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
        menu.style.maxHeight = '400px';
        menu.style.overflowY = 'auto';
        menu.style.padding = '8px';
        menu.style.display = 'grid';
        menu.style.gridTemplateColumns = 'repeat(4, 1fr)';
        menu.style.gap = '4px';
        document.body.appendChild(menu);
      }

      menu.style.display = 'grid';
      menu.style.left = `${rect.left}px`;
      menu.style.top = `${rect.bottom + 4}px`;
      menu.style.width = `${Math.max(200, rect.width)}px`;

      // Limpar conteúdo anterior
      menu.innerHTML = '';

      // Adicionar cores
      colors.forEach((color) => {
        const item = document.createElement('div');
        item.style.display = 'flex';
        item.style.flexDirection = 'column';
        item.style.alignItems = 'center';
        item.style.padding = '8px';
        item.style.cursor = 'pointer';
        item.style.borderRadius = '4px';
        item.style.transition = 'background-color 0.2s';
        
        item.onmouseenter = () => {
          item.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
        };
        item.onmouseleave = () => {
          item.style.backgroundColor = 'transparent';
        };
        
        item.onclick = () => {
          onSelect(color.hex);
          onDismiss();
        };

        const colorBox = document.createElement('div');
        colorBox.style.width = '32px';
        colorBox.style.height = '32px';
        colorBox.style.backgroundColor = color.hex;
        colorBox.style.border = '1px solid #ccc';
        colorBox.style.borderRadius = '4px';
        colorBox.style.marginBottom = '4px';
        colorBox.style.boxShadow = '0 1px 3px rgba(0,0,0,0.2)';

        const label = document.createElement('span');
        label.textContent = color.name;
        label.style.fontSize = '11px';
        label.style.textAlign = 'center';
        label.style.color = '#333';

        item.appendChild(colorBox);
        item.appendChild(label);
        menu.appendChild(item);
      });

      // Fechar ao clicar fora
      const handleClickOutside = (e: MouseEvent) => {
        if (menu && !menu.contains(e.target as Node) && !anchor.contains(e.target as Node)) {
          onDismiss();
        }
      };

      setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 0);

      return () => {
        document.removeEventListener('click', handleClickOutside);
      };
    } else {
      // Esconder menu
      const menu = document.getElementById(menuId);
      if (menu) {
        menu.style.display = 'none';
      }
    }
  }, [visible, colors, onSelect, onDismiss, anchorRef, menuId]);

  return null;
};

export default function RichTextEditor({ 
  value, 
  onChange, 
  placeholder = '',
  onFileUpload,
  disabled = false
}: RichTextEditorProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const [imageMenuVisible, setImageMenuVisible] = useState(false);
  const [fileMenuVisible, setFileMenuVisible] = useState(false);
  const [colorMenuVisible, setColorMenuVisible] = useState(false);
  const [highlightMenuVisible, setHighlightMenuVisible] = useState(false);
  const [fontSizeMenuVisible, setFontSizeMenuVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [linkDialogVisible, setLinkDialogVisible] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [resizingElement, setResizingElement] = useState<HTMLElement | null>(null);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const colorButtonRef = useRef<HTMLElement | null>(null);
  const highlightButtonRef = useRef<HTMLElement | null>(null);
  
  // Refs para preservar a seleção
  const savedSelectionRef = useRef<Range | null>(null);
  const savedSelectionContainerRef = useRef<HTMLElement | null>(null);
  
  // Callback refs para obter o elemento do botão
  const setColorButtonRef = useCallback((node: any) => {
    if (Platform.OS === 'web' && node) {
      // Encontrar o botão dentro do wrapper
      const button = node.querySelector?.('button') || node.firstElementChild || node;
      colorButtonRef.current = button as HTMLElement;
    }
  }, []);
  
  const setHighlightButtonRef = useCallback((node: any) => {
    if (Platform.OS === 'web' && node) {
      // Encontrar o botão dentro do wrapper
      const button = node.querySelector?.('button') || node.firstElementChild || node;
      highlightButtonRef.current = button as HTMLElement;
    }
  }, []);
  
  // Função para salvar a seleção atual
  const saveSelection = useCallback(() => {
    if (Platform.OS !== 'web' || !editorRef.current) return;
    
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      // Verificar se a seleção está dentro do editor
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        savedSelectionRef.current = range.cloneRange();
        savedSelectionContainerRef.current = editorRef.current;
      }
    }
  }, []);
  
  // Função para restaurar a seleção salva
  const restoreSelection = useCallback((): boolean => {
    if (Platform.OS !== 'web' || !editorRef.current) return false;
    
    const editor = editorRef.current;
    editor.focus();
    
    const selection = window.getSelection();
    if (!selection) return false;
    
    // Tentar restaurar seleção salva
    if (savedSelectionRef.current && savedSelectionContainerRef.current === editor) {
      try {
        selection.removeAllRanges();
        selection.addRange(savedSelectionRef.current.cloneRange());
        return true;
      } catch (e) {
        console.warn('Failed to restore saved selection:', e);
      }
    }
    
    // Se não há seleção salva, verificar se há seleção atual
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editor.contains(range.commonAncestorContainer)) {
        return true;
      }
    }
    
    // Se não há seleção válida, criar uma no final
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
    
    return true;
  }, []);

  // Função auxiliar para garantir que o editor está focado e há seleção
  const ensureSelection = useCallback((): boolean => {
    return restoreSelection();
  }, [restoreSelection]);

  // Função melhorada para executar comandos
  const execCommand = useCallback((command: string, value?: string) => {
    if (!ensureSelection()) return;
    
    const editor = editorRef.current;
    if (!editor) return;
    
    try {
      // Executar o comando
      const success = document.execCommand(command, false, value);
      
      if (success) {
        // Atualizar o conteúdo
        onChange(editor.innerHTML);
        // Manter o foco
        editor.focus();
      } else {
        console.warn(`Command ${command} failed`);
      }
    } catch (error) {
      console.error(`Error executing command ${command}:`, error);
    }
  }, [ensureSelection, onChange]);

  // Função melhorada para aplicar cor de texto
  const setTextColor = useCallback((color: string) => {
    if (!restoreSelection()) return;
    
    const editor = editorRef.current;
    if (!editor) return;
    
    try {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      const range = selection.getRangeAt(0);
      
      // Se há seleção, aplicar cor
      if (!range.collapsed) {
        // Usar execCommand primeiro (mais confiável)
        const success = document.execCommand('foreColor', false, color);
        
        if (!success) {
          // Fallback: aplicar manualmente usando span
          const span = document.createElement('span');
          span.style.color = color;
          
          try {
            range.surroundContents(span);
          } catch (e) {
            // Se surroundContents falhar, usar extractContents
            const contents = range.extractContents();
            span.appendChild(contents);
            range.insertNode(span);
          }
          
          // Atualizar seleção para dentro do span
          selection.removeAllRanges();
          const newRange = document.createRange();
          newRange.selectNodeContents(span);
          newRange.collapse(false);
          selection.addRange(newRange);
        } else {
          // Manter a seleção após execCommand
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } else {
        // Se não há seleção, inserir um span vazio com a cor
        const span = document.createElement('span');
        span.style.color = color;
        span.textContent = '\u200B'; // Zero-width space
        range.insertNode(span);
        
        // Mover cursor para dentro do span
        const newRange = document.createRange();
        newRange.setStartAfter(span);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
      
      onChange(editor.innerHTML);
      editor.focus();
      
      // Limpar seleção salva após uso
      savedSelectionRef.current = null;
    } catch (error) {
      console.error('Error setting text color:', error);
    }
    
    setColorMenuVisible(false);
  }, [restoreSelection, onChange]);

  // Função melhorada para aplicar cor de fundo (highlight)
  const setHighlightColor = useCallback((color: string) => {
    if (!restoreSelection()) return;
    
    const editor = editorRef.current;
    if (!editor) return;
    
    try {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      const range = selection.getRangeAt(0);
      
      // Se há seleção, aplicar cor de fundo
      if (!range.collapsed) {
        // Usar execCommand primeiro (mais confiável)
        const success = document.execCommand('backColor', false, color);
        
        if (!success) {
          // Fallback: aplicar manualmente usando span
          const span = document.createElement('span');
          span.style.backgroundColor = color;
          
          try {
            range.surroundContents(span);
          } catch (e) {
            // Se surroundContents falhar, usar extractContents
            const contents = range.extractContents();
            span.appendChild(contents);
            range.insertNode(span);
          }
          
          // Atualizar seleção para dentro do span
          selection.removeAllRanges();
          const newRange = document.createRange();
          newRange.selectNodeContents(span);
          newRange.collapse(false);
          selection.addRange(newRange);
        } else {
          // Manter a seleção após execCommand
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } else {
        // Se não há seleção, inserir um span vazio com a cor
        const span = document.createElement('span');
        span.style.backgroundColor = color;
        span.textContent = '\u200B'; // Zero-width space
        range.insertNode(span);
        
        // Mover cursor para dentro do span
        const newRange = document.createRange();
        newRange.setStartAfter(span);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
      
      onChange(editor.innerHTML);
      editor.focus();
      
      // Limpar seleção salva após uso
      savedSelectionRef.current = null;
    } catch (error) {
      console.error('Error setting highlight color:', error);
    }
    
    setHighlightMenuVisible(false);
  }, [restoreSelection, onChange]);

  // Função melhorada para aplicar tamanho de fonte
  const setFontSize = useCallback((size: string) => {
    if (!restoreSelection()) return;
    
    const editor = editorRef.current;
    if (!editor) return;
    
    try {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      const range = selection.getRangeAt(0);
      
      // Se há seleção, aplicar tamanho
      if (!range.collapsed) {
        const span = document.createElement('span');
        span.style.fontSize = size;
        
        try {
          range.surroundContents(span);
        } catch (e) {
          // Se surroundContents falhar, usar extractContents
          const contents = range.extractContents();
          span.appendChild(contents);
          range.insertNode(span);
        }
        
        // Atualizar seleção para dentro do span
        selection.removeAllRanges();
        const newRange = document.createRange();
        newRange.selectNodeContents(span);
        newRange.collapse(false);
        selection.addRange(newRange);
      } else {
        // Se não há seleção, inserir um span vazio com o tamanho
        const span = document.createElement('span');
        span.style.fontSize = size;
        span.textContent = '\u200B'; // Zero-width space
        range.insertNode(span);
        
        // Mover cursor para dentro do span
        const newRange = document.createRange();
        newRange.setStartAfter(span);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
      
      onChange(editor.innerHTML);
      editor.focus();
      
      // Limpar seleção salva após uso
      savedSelectionRef.current = null;
    } catch (error) {
      console.error('Error setting font size:', error);
    }
    
    setFontSizeMenuVisible(false);
  }, [restoreSelection, onChange]);

  // Função para inserir link com texto e URL
  const insertLink = useCallback((text: string, url: string) => {
    if (!restoreSelection()) return;
    
    const editor = editorRef.current;
    if (!editor) return;
    
    if (!text.trim() || !url.trim()) {
      return;
    }
    
    // Garantir que a URL começa com http:// ou https://
    let finalUrl = url.trim();
    if (!finalUrl.match(/^https?:\/\//i)) {
      finalUrl = 'http://' + finalUrl;
    }
    
    try {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      const range = selection.getRangeAt(0);
      
      // Se há texto selecionado, usar esse texto, senão usar o texto fornecido
      const linkText = !range.collapsed ? range.toString() : text;
      
      // Criar elemento de link
      const link = document.createElement('a');
      link.href = finalUrl;
      link.textContent = linkText;
      link.style.color = colors.primary || '#1976d2';
      link.style.textDecoration = 'none';
      
      // Se há seleção, substituir pela link
      if (!range.collapsed) {
        range.deleteContents();
        range.insertNode(link);
      } else {
        // Se não há seleção, inserir o link na posição do cursor
        range.insertNode(link);
      }
      
      // Mover cursor para depois do link
      selection.removeAllRanges();
      const newRange = document.createRange();
      newRange.setStartAfter(link);
      newRange.collapse(true);
      selection.addRange(newRange);
      
      onChange(editor.innerHTML);
      editor.focus();
      
      // Limpar seleção salva após uso
      savedSelectionRef.current = null;
    } catch (error) {
      console.error('Error inserting link:', error);
    }
  }, [restoreSelection, onChange, colors]);

  useEffect(() => {
    if (Platform.OS === 'web' && editorRef.current) {
      const editor = editorRef.current;
      
      // Set initial content or clear if value is empty
      // Sempre sincronizar quando o value prop mudar
      const newValue = value || '';
      
      // Se o value é vazio, limpar o editor
      if (!newValue || newValue.trim() === '' || newValue === '<br>' || newValue === '<br/>') {
        if (editor.innerHTML.trim() !== '' && editor.innerHTML.trim() !== '<br>' && editor.innerHTML.trim() !== '<br/>') {
          editor.innerHTML = '';
        }
      } else {
        // Comparar conteúdo normalizado (remover espaços extras e tags vazias)
        const currentContent = editor.innerHTML.trim();
        const normalizedCurrent = currentContent.replace(/\s+/g, ' ').replace(/<br\s*\/?>/gi, '').trim();
        const normalizedNew = newValue.replace(/\s+/g, ' ').replace(/<br\s*\/?>/gi, '').trim();
        
        if (normalizedCurrent !== normalizedNew) {
          editor.innerHTML = newValue;
        }
      }
      
      // Handle content changes
      const handleInput = () => {
        if (editor.innerHTML !== value) {
          onChange(editor.innerHTML);
        }
      };
      
      // Handle paste events to support image paste
      const handlePaste = (e: ClipboardEvent) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        
        const items = e.clipboardData?.items;
        if (items) {
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.type.indexOf('image') !== -1) {
              e.preventDefault();
              const file = item.getAsFile();
              if (file && onFileUpload) {
                handleFileUpload(file);
              }
              return;
            }
          }
        }
      };
      
      // Handle drag and drop
      const handleDragOver = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
          editor.style.borderColor = colors.primary || '#1976d2';
        }
      };
      
      const handleDragLeave = (e: DragEvent) => {
        editor.style.borderColor = colors.border || '#ccc';
      };
      
      const handleDrop = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        editor.style.borderColor = colors.border || '#ccc';
        
        if (disabled || !onFileUpload) return;
        
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
          Array.from(files).forEach(file => {
            handleFileUpload(file);
          });
        }
      };
      
      // Add resize handles to images and videos
      const addResizeHandles = () => {
        if (disabled) return;
        
        const mediaElements = editor.querySelectorAll('img, video');
        mediaElements.forEach((element) => {
          const el = element as HTMLElement;
          if (!el.dataset.resizeHandleAdded) {
            el.style.position = 'relative';
            el.style.display = 'inline-block';
            el.style.maxWidth = '100%';
            el.style.cursor = 'move';
            
            // Create resize handle
            const handle = document.createElement('div');
            handle.style.position = 'absolute';
            handle.style.bottom = '0';
            handle.style.right = '0';
            handle.style.width = '16px';
            handle.style.height = '16px';
            handle.style.backgroundColor = colors.primary || '#1976d2';
            handle.style.border = '2px solid white';
            handle.style.borderRadius = '4px';
            handle.style.cursor = 'nwse-resize';
            handle.style.zIndex = '1000';
            handle.className = 'resize-handle';
            
            handle.addEventListener('mousedown', (e) => {
              e.preventDefault();
              e.stopPropagation();
              setResizingElement(el);
              const rect = el.getBoundingClientRect();
              setResizeStart({
                x: e.clientX,
                y: e.clientY,
                width: rect.width,
                height: rect.height
              });
            });
            
            el.appendChild(handle);
            el.dataset.resizeHandleAdded = 'true';
          }
        });
      };
      
      // Observe changes to add resize handles
      const observer = new MutationObserver(() => {
        addResizeHandles();
      });
      
      observer.observe(editor, { childList: true, subtree: true });
      addResizeHandles();
      
      // Salvar seleção quando o usuário seleciona texto
      const handleSelectionChange = () => {
        if (!disabled) {
          saveSelection();
        }
      };
      
      editor.addEventListener('input', handleInput);
      editor.addEventListener('paste', handlePaste as any);
      editor.addEventListener('dragover', handleDragOver);
      editor.addEventListener('dragleave', handleDragLeave);
      editor.addEventListener('drop', handleDrop);
      document.addEventListener('selectionchange', handleSelectionChange);
      
      // Handle resize
      const handleMouseMove = (e: MouseEvent) => {
        if (resizingElement) {
          const deltaX = e.clientX - resizeStart.x;
          const deltaY = e.clientY - resizeStart.y;
          const aspectRatio = resizeStart.width / resizeStart.height;
          
          const newWidth = Math.max(50, resizeStart.width + deltaX);
          const newHeight = newWidth / aspectRatio;
          
          resizingElement.style.width = `${newWidth}px`;
          resizingElement.style.height = `${newHeight}px`;
          resizingElement.style.maxWidth = '100%';
        }
      };
      
      const handleMouseUp = () => {
        if (resizingElement) {
          onChange(editor.innerHTML);
          setResizingElement(null);
        }
      };
      
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        editor.removeEventListener('input', handleInput);
        editor.removeEventListener('paste', handlePaste as any);
        editor.removeEventListener('dragover', handleDragOver);
        editor.removeEventListener('dragleave', handleDragLeave);
        editor.removeEventListener('drop', handleDrop);
        document.removeEventListener('selectionchange', handleSelectionChange);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        observer.disconnect();
      };
    }
  }, [value, onChange, onFileUpload, disabled, colors, resizingElement, resizeStart]);

  const insertFileElement = useCallback((url: string, fileType: string, fileName: string) => {
    if (!editorRef.current || disabled) return;

    let html = '';
    
    if (SUPPORTED_IMAGE_TYPES.includes(fileType)) {
      html = `<img src="${url}" alt="${fileName}" style="max-width: 100%; height: auto; display: inline-block; margin: 8px 0; border-radius: 4px; position: relative;" data-resize-handle-added="false" />`;
    } else if (SUPPORTED_VIDEO_TYPES.includes(fileType)) {
      html = `<video src="${url}" controls style="max-width: 100%; height: auto; display: inline-block; margin: 8px 0; border-radius: 4px; position: relative;" data-resize-handle-added="false" />`;
    } else if (SUPPORTED_AUDIO_TYPES.includes(fileType)) {
      html = `<audio src="${url}" controls style="width: 100%; display: block; margin: 8px 0;" />`;
    } else {
      html = `<div style="display: inline-flex; align-items: center; padding: 8px 12px; margin: 4px; background-color: ${colors.surfaceVariant || '#f0f0f0'}; border-radius: 4px; border: 1px solid ${colors.border || '#ddd'};">
        <span style="margin-right: 8px;">📎</span>
        <a href="${url}" download="${fileName}" style="color: ${colors.primary || '#1976d2'}; text-decoration: none; font-weight: 500;">${fileName}</a>
      </div>`;
    }
    
    // Insert HTML at cursor position or at end
    try {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        if (editorRef.current.contains(range.commonAncestorContainer)) {
          range.deleteContents();
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = html;
          const fragment = document.createDocumentFragment();
          while (tempDiv.firstChild) {
            fragment.appendChild(tempDiv.firstChild);
          }
          range.insertNode(fragment);
          range.setStartAfter(fragment.lastChild || range.startContainer);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
        } else {
          editorRef.current.insertAdjacentHTML('beforeend', html);
        }
      } else {
        editorRef.current.insertAdjacentHTML('beforeend', html);
      }
    } catch (e) {
      console.warn('Error inserting HTML, using fallback:', e);
      editorRef.current.insertAdjacentHTML('beforeend', html);
    }
    
    if (editorRef.current) {
      editorRef.current.focus();
      setTimeout(() => {
        if (editorRef.current) {
          const event = new Event('input', { bubbles: true });
          editorRef.current.dispatchEvent(event);
          onChange(editorRef.current.innerHTML);
        }
      }, 50);
    }
  }, [colors, onChange, disabled]);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!onFileUpload || disabled) return;
    
    setUploading(true);
    try {
      const url = await onFileUpload(file);
      if (Platform.OS === 'web' && editorRef.current) {
        insertFileElement(url, file.type, file.name);
        setTimeout(() => {
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        }, 100);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      if (Platform.OS === 'web') {
        alert('Erro ao fazer upload do arquivo. Por favor, tente novamente.');
      }
    } finally {
      setUploading(false);
    }
  }, [onFileUpload, insertFileElement, disabled, onChange]);

  const handleFileSelect = async (accept?: string, multiple: boolean = true) => {
    if (Platform.OS !== 'web' || !onFileUpload || disabled) return;
    
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('multiple', 'multiple');
    if (accept) {
      input.setAttribute('accept', accept);
    }
    input.click();
    
    input.onchange = () => {
      const files = input.files;
      if (files && files.length > 0) {
        Array.from(files).forEach(file => {
          handleFileUpload(file);
        });
      }
    };
  };

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { backgroundColor: colors.surface, opacity: disabled ? 0.6 : 1 }]}>
        {/* Toolbar */}
        <View style={[styles.toolbar, { backgroundColor: colors.surfaceVariant, borderBottomColor: colors.border }]}>
          <View style={styles.toolbarGroup}>
            <IconButton
              icon="format-bold"
              size={20}
              onPress={() => execCommand('bold')}
              iconColor={colors.text}
              disabled={disabled}
            />
            <IconButton
              icon="format-italic"
              size={20}
              onPress={() => execCommand('italic')}
              iconColor={colors.text}
              disabled={disabled}
            />
            <IconButton
              icon="format-underline"
              size={20}
              onPress={() => execCommand('underline')}
              iconColor={colors.text}
              disabled={disabled}
            />
            <Divider style={[styles.divider, { backgroundColor: colors.border }]} />
            {Platform.OS === 'web' ? (
              <>
                <View
                  ref={setColorButtonRef}
                  style={{ display: 'inline-block' } as any}
                >
                  <IconButton
                    icon="format-color-text"
                    size={20}
                    onPress={() => {
                      saveSelection();
                      setColorMenuVisible(!colorMenuVisible);
                    }}
                    iconColor={colors.text}
                    disabled={disabled}
                  />
                </View>
                <ColorMenuPortal
                  visible={colorMenuVisible}
                  onDismiss={() => setColorMenuVisible(false)}
                  colors={TEXT_COLORS}
                  onSelect={setTextColor}
                  anchorRef={colorButtonRef}
                  menuId="text-color-menu"
                />
                <View
                  ref={setHighlightButtonRef}
                  style={{ display: 'inline-block' } as any}
                >
                  <IconButton
                    icon="format-color-highlight"
                    size={20}
                    onPress={() => {
                      saveSelection();
                      setHighlightMenuVisible(!highlightMenuVisible);
                    }}
                    iconColor={colors.text}
                    disabled={disabled}
                  />
                </View>
                <ColorMenuPortal
                  visible={highlightMenuVisible}
                  onDismiss={() => setHighlightMenuVisible(false)}
                  colors={HIGHLIGHT_COLORS}
                  onSelect={setHighlightColor}
                  anchorRef={highlightButtonRef}
                  menuId="highlight-color-menu"
                />
              </>
            ) : (
              <>
                <Menu
                  visible={colorMenuVisible}
                  onDismiss={() => setColorMenuVisible(false)}
                  anchor={
                    <IconButton
                      icon="format-color-text"
                      size={20}
                      onPress={() => {
                        saveSelection();
                        setColorMenuVisible(true);
                      }}
                      iconColor={colors.text}
                      disabled={disabled}
                    />
                  }
                >
                  {TEXT_COLORS.map((color) => (
                    <Menu.Item
                      key={color.hex}
                      onPress={() => {
                        setTextColor(color.hex);
                        setColorMenuVisible(false);
                      }}
                      title={color.name}
                    />
                  ))}
                </Menu>
                <Menu
                  visible={highlightMenuVisible}
                  onDismiss={() => setHighlightMenuVisible(false)}
                  anchor={
                    <IconButton
                      icon="format-color-highlight"
                      size={20}
                      onPress={() => {
                        saveSelection();
                        setHighlightMenuVisible(true);
                      }}
                      iconColor={colors.text}
                      disabled={disabled}
                    />
                  }
                >
                  {HIGHLIGHT_COLORS.map((color) => (
                    <Menu.Item
                      key={color.hex}
                      onPress={() => {
                        setHighlightColor(color.hex);
                        setHighlightMenuVisible(false);
                      }}
                      title={color.name}
                    />
                  ))}
                </Menu>
              </>
            )}
            <Menu
              visible={fontSizeMenuVisible}
              onDismiss={() => setFontSizeMenuVisible(false)}
              anchor={
                <IconButton
                  icon="format-size"
                  size={20}
                  onPress={() => {
                    saveSelection();
                    setFontSizeMenuVisible(true);
                  }}
                  iconColor={colors.text}
                  disabled={disabled}
                />
              }
            >
              {FONT_SIZES.map((size) => (
                <Menu.Item
                  key={size.value}
                  onPress={() => setFontSize(size.value)}
                  title={size.label}
                />
              ))}
            </Menu>
            <Divider style={[styles.divider, { backgroundColor: colors.border }]} />
            <IconButton
              icon="format-list-bulleted"
              size={20}
              onPress={() => execCommand('insertUnorderedList')}
              iconColor={colors.text}
              disabled={disabled}
            />
            <IconButton
              icon="format-list-numbered"
              size={20}
              onPress={() => execCommand('insertOrderedList')}
              iconColor={colors.text}
              disabled={disabled}
            />
            <Divider style={[styles.divider, { backgroundColor: colors.border }]} />
            <IconButton
              icon="link"
              size={20}
              onPress={() => {
                if (Platform.OS === 'web') {
                  // Obter texto selecionado se houver
                  const selection = window.getSelection();
                  let selectedText = '';
                  if (selection && selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    if (!range.collapsed && editorRef.current?.contains(range.commonAncestorContainer)) {
                      selectedText = range.toString();
                    }
                  }
                  setLinkText(selectedText);
                  setLinkUrl('');
                  saveSelection();
                  setLinkDialogVisible(true);
                } else {
                  // Fallback para mobile
                  const url = prompt('Digite a URL:');
                  if (url) execCommand('createLink', url);
                }
              }}
              iconColor={colors.text}
              disabled={disabled}
            />
            <Menu
              visible={imageMenuVisible}
              onDismiss={() => setImageMenuVisible(false)}
              anchor={
                <IconButton
                  icon="image"
                  size={20}
                  onPress={() => setImageMenuVisible(true)}
                  iconColor={colors.text}
                  disabled={disabled}
                />
              }
            >
              <Menu.Item
                onPress={() => {
                  setImageMenuVisible(false);
                  handleFileSelect('image/*', true);
                }}
                title="Upload Imagens (Múltiplas)"
              />
            </Menu>
            <Menu
              visible={fileMenuVisible}
              onDismiss={() => setFileMenuVisible(false)}
              anchor={
                <IconButton
                  icon="paperclip"
                  size={20}
                  onPress={() => setFileMenuVisible(true)}
                  iconColor={colors.text}
                  disabled={disabled}
                />
              }
            >
              <Menu.Item
                onPress={() => {
                  setFileMenuVisible(false);
                  handleFileSelect('video/*', true);
                }}
                title="Upload Vídeos (Múltiplos)"
              />
              <Menu.Item
                onPress={() => {
                  setFileMenuVisible(false);
                  handleFileSelect('audio/*', true);
                }}
                title="Upload Áudios (Múltiplos)"
              />
              <Menu.Item
                onPress={() => {
                  setFileMenuVisible(false);
                  handleFileSelect(undefined, true);
                }}
                title="Upload Arquivos (Múltiplos)"
              />
            </Menu>
            <Divider style={[styles.divider, { backgroundColor: colors.border }]} />
            <IconButton
              icon="format-clear"
              size={20}
              onPress={() => execCommand('removeFormat')}
              iconColor={colors.text}
              disabled={disabled}
            />
            {uploading && (
              <View style={styles.uploadingIndicator}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            )}
          </View>
        </View>
        
        {/* Editor */}
        {Platform.OS === 'web' && (
          <div
            ref={editorRef as any}
            contentEditable={!disabled}
            suppressContentEditableWarning
            style={{
              minHeight: 200,
              padding: 12,
              border: `1px solid ${colors.border || '#ccc'}`,
              borderRadius: 4,
              backgroundColor: disabled ? colors.surfaceVariant : colors.background,
              color: colors.text,
              outline: 'none',
              overflowY: 'auto',
              maxHeight: 400,
              cursor: disabled ? 'not-allowed' : 'text',
            } as React.CSSProperties}
            data-placeholder={placeholder}
            onFocus={() => !disabled && setShowToolbar(true)}
            onBlur={() => setShowToolbar(false)}
          />
        )}
        
        <style>{`
          [contenteditable][data-placeholder]:empty:before {
            content: attr(data-placeholder);
            color: ${colors.textSecondary};
            pointer-events: none;
          }
          [contenteditable] img {
            max-width: 100%;
            height: auto;
            display: inline-block;
            margin: 8px 0;
            border-radius: 4px;
            cursor: move;
            position: relative;
          }
          [contenteditable] img:hover {
            opacity: 0.9;
            box-shadow: 0 0 4px ${colors.primary || '#1976d2'};
          }
          [contenteditable] video {
            max-width: 100%;
            height: auto;
            display: inline-block;
            margin: 8px 0;
            border-radius: 4px;
            position: relative;
          }
          [contenteditable] video:hover {
            box-shadow: 0 0 4px ${colors.primary || '#1976d2'};
          }
          [contenteditable] .resize-handle {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 16px;
            height: 16px;
            background-color: ${colors.primary || '#1976d2'};
            border: 2px solid white;
            border-radius: 4px;
            cursor: nwse-resize;
            z-index: 1000;
          }
          [contenteditable] .resize-handle:hover {
            background-color: ${colors.primary || '#1976d2'};
            transform: scale(1.2);
          }
          [contenteditable] audio {
            width: 100%;
            display: block;
            margin: 8px 0;
          }
          [contenteditable] a {
            color: ${colors.primary || '#1976d2'};
            text-decoration: none;
          }
          [contenteditable] a:hover {
            text-decoration: underline;
          }
        `}</style>
        
        {/* Dialog para inserir link */}
        <Portal>
          <Dialog
            visible={linkDialogVisible}
            onDismiss={() => setLinkDialogVisible(false)}
            style={{ backgroundColor: colors.surface }}
          >
            <Dialog.Title style={{ color: colors.text }}>{t('tickets.insertLink', 'Inserir Link')}</Dialog.Title>
            <Dialog.Content>
              <RNTextInput
                label={t('tickets.linkText', 'Texto do Link')}
                value={linkText}
                onChangeText={setLinkText}
                mode="outlined"
                style={{ marginBottom: 16 }}
                theme={{ colors: { primary: colors.primary } }}
                placeholder={t('tickets.linkTextPlaceholder', 'Digite o texto que aparecerá no link')}
              />
              <RNTextInput
                label={t('tickets.linkUrl', 'URL')}
                value={linkUrl}
                onChangeText={setLinkUrl}
                mode="outlined"
                keyboardType="url"
                autoCapitalize="none"
                theme={{ colors: { primary: colors.primary } }}
                placeholder="https://exemplo.com"
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button
                onPress={() => {
                  setLinkDialogVisible(false);
                  setLinkText('');
                  setLinkUrl('');
                }}
                textColor={colors.textSecondary}
              >
                {t('common.cancel', 'Cancelar')}
              </Button>
              <Button
                onPress={() => {
                  if (linkText.trim() && linkUrl.trim()) {
                    insertLink(linkText, linkUrl);
                    setLinkDialogVisible(false);
                    setLinkText('');
                    setLinkUrl('');
                  }
                }}
                textColor={colors.primary}
                disabled={!linkText.trim() || !linkUrl.trim()}
              >
                {t('tickets.insert', 'Inserir')}
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    );
  }

  // Fallback for mobile - simple text input
  return (
    <RNTextInput
      value={value.replace(/<[^>]*>/g, '')}
      onChangeText={(text) => onChange(text)}
      mode="outlined"
      multiline
      numberOfLines={10}
      placeholder={placeholder}
      style={styles.mobileInput}
      disabled={disabled}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
  },
  toolbar: {
    flexDirection: 'row',
    padding: 4,
    borderBottomWidth: 1,
  },
  toolbarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    width: 1,
    height: 24,
    marginHorizontal: 4,
  },
  uploadingIndicator: {
    marginLeft: 8,
    padding: 4,
  },
  mobileInput: {
    minHeight: 200,
  },
});
