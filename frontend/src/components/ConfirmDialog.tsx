import React from 'react';
import { Portal, Dialog, Button, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmButtonColor?: string;
  destructive?: boolean;
}

export default function ConfirmDialog({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText,
  cancelText,
  destructive = false,
  confirmButtonColor,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={onCancel}
        style={{ backgroundColor: colors.surface }}
      >
        <Dialog.Title style={{ color: colors.text }}>{title}</Dialog.Title>
        <Dialog.Content>
          <Text style={{ color: colors.text }}>{message}</Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button
            onPress={onCancel}
            textColor={colors.textSecondary}
            style={{ marginRight: 8 }}
          >
            {cancelText || t('common.cancel', 'Cancelar')}
          </Button>
          <Button
            onPress={onConfirm}
            mode="contained"
            buttonColor={confirmButtonColor || (destructive ? colors.error : colors.primary)}
            textColor={destructive ? '#FFFFFF' : colors.onPrimary}
          >
            {confirmText || t('common.confirm', 'Confirmar')}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}


