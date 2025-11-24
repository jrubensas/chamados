import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Text, useTheme as usePaperTheme, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function EditProfileScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user, refreshUser } = useAuth();
  const paperTheme = usePaperTheme();

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    current_password: '',
    new_password: '',
    new_password_confirm: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [changePassword, setChangePassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || '',
        username: user.username || '',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        current_password: '',
        new_password: '',
        new_password_confirm: '',
      });
    }
  }, [user]);

  const handleSubmit = async () => {
    // Validation
    setErrors({});
    
    if (!formData.email.trim()) {
      setErrors({ email: t('auth.fieldRequired') });
      return;
    }
    if (!formData.username.trim()) {
      setErrors({ username: t('auth.fieldRequired') });
      return;
    }
    if (!formData.first_name.trim()) {
      setErrors({ first_name: t('auth.fieldRequired') });
      return;
    }
    if (!formData.last_name.trim()) {
      setErrors({ last_name: t('auth.fieldRequired') });
      return;
    }

    if (changePassword) {
      if (!formData.current_password) {
        setErrors({ current_password: t('auth.fieldRequired') });
        return;
      }
      if (!formData.new_password) {
        setErrors({ new_password: t('auth.fieldRequired') });
        return;
      }
      if (formData.new_password.length < 8) {
        setErrors({ new_password: t('auth.passwordMinLength') });
        return;
      }
      if (formData.new_password !== formData.new_password_confirm) {
        setErrors({ new_password_confirm: t('auth.passwordsDoNotMatch') });
        return;
      }
    }

    setShowConfirmDialog(true);
  };

  const executeSubmit = async () => {
    setLoading(true);
    setErrors({});

    try {
      const payload: any = {
        email: formData.email,
        username: formData.username,
        first_name: formData.first_name,
        last_name: formData.last_name,
      };

      // Change password first if requested
      if (changePassword) {
        await api.post('/auth/password-change/', {
          current_password: formData.current_password,
          new_password: formData.new_password,
        });
      }

      // Update profile data
      await api.patch('/auth/profile/update/', payload);
      
      // Refresh user data
      await refreshUser();
      
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('profile.profileUpdated', 'Perfil atualizado com sucesso'),
      });
      
      navigation.goBack();
    } catch (error: any) {
      const backendErrors = error.response?.data;
      if (backendErrors) {
        setErrors(backendErrors);
        Toast.show({
          type: 'error',
          text1: t('common.error'),
          text2: backendErrors.detail || backendErrors.non_field_errors || t('common.errorSavingData'),
        });
      } else {
        Toast.show({
          type: 'error',
          text1: t('common.error'),
          text2: t('common.errorSavingData'),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text variant="headlineSmall" style={[styles.title, { color: colors.text }]}>
          {t('profile.editProfile', 'Editar Perfil')}
        </Text>

        <TextInput
          label={t('auth.email')}
          value={formData.email}
          onChangeText={(text) => {
            setFormData({ ...formData, email: text });
            setErrors({ ...errors, email: undefined });
          }}
          mode="outlined"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
          error={!!errors.email}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.email && <Text style={styles.errorText}>{Array.isArray(errors.email) ? errors.email[0] : errors.email}</Text>}

        <TextInput
          label={t('auth.username')}
          value={formData.username}
          onChangeText={(text) => {
            setFormData({ ...formData, username: text });
            setErrors({ ...errors, username: undefined });
          }}
          mode="outlined"
          style={styles.input}
          error={!!errors.username}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.username && <Text style={styles.errorText}>{Array.isArray(errors.username) ? errors.username[0] : errors.username}</Text>}

        <TextInput
          label={t('auth.firstName')}
          value={formData.first_name}
          onChangeText={(text) => {
            setFormData({ ...formData, first_name: text });
            setErrors({ ...errors, first_name: undefined });
          }}
          mode="outlined"
          style={styles.input}
          error={!!errors.first_name}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.first_name && <Text style={styles.errorText}>{Array.isArray(errors.first_name) ? errors.first_name[0] : errors.first_name}</Text>}

        <TextInput
          label={t('auth.lastName')}
          value={formData.last_name}
          onChangeText={(text) => {
            setFormData({ ...formData, last_name: text });
            setErrors({ ...errors, last_name: undefined });
          }}
          mode="outlined"
          style={styles.input}
          error={!!errors.last_name}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.last_name && <Text style={styles.errorText}>{Array.isArray(errors.last_name) ? errors.last_name[0] : errors.last_name}</Text>}

        <Divider style={styles.divider} />

        <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('profile.changePassword', 'Alterar Senha')}
        </Text>

        <Button
          mode={changePassword ? 'contained' : 'outlined'}
          onPress={() => {
            setChangePassword(!changePassword);
            setFormData({
              ...formData,
              current_password: '',
              new_password: '',
              new_password_confirm: '',
            });
            setErrors({
              ...errors,
              current_password: undefined,
              new_password: undefined,
              new_password_confirm: undefined,
            });
          }}
          style={styles.toggleButton}
          labelStyle={{ color: changePassword ? colors.onPrimary : colors.primary }}
        >
          {changePassword ? t('profile.cancelPasswordChange', 'Cancelar Alteração') : t('profile.changePassword', 'Alterar Senha')}
        </Button>

        {changePassword && (
          <>
            <TextInput
              label={t('profile.currentPassword', 'Senha Atual')}
              value={formData.current_password}
              onChangeText={(text) => {
                setFormData({ ...formData, current_password: text });
                setErrors({ ...errors, current_password: undefined });
              }}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              error={!!errors.current_password}
              theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
            />
            {errors.current_password && <Text style={styles.errorText}>{Array.isArray(errors.current_password) ? errors.current_password[0] : errors.current_password}</Text>}

            <TextInput
              label={t('profile.newPassword', 'Nova Senha')}
              value={formData.new_password}
              onChangeText={(text) => {
                setFormData({ ...formData, new_password: text });
                setErrors({ ...errors, new_password: undefined });
              }}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              error={!!errors.new_password}
              theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
            />
            {errors.new_password && <Text style={styles.errorText}>{Array.isArray(errors.new_password) ? errors.new_password[0] : errors.new_password}</Text>}

            <TextInput
              label={t('profile.confirmNewPassword', 'Confirmar Nova Senha')}
              value={formData.new_password_confirm}
              onChangeText={(text) => {
                setFormData({ ...formData, new_password_confirm: text });
                setErrors({ ...errors, new_password_confirm: undefined });
              }}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              error={!!errors.new_password_confirm}
              theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
            />
            {errors.new_password_confirm && <Text style={styles.errorText}>{Array.isArray(errors.new_password_confirm) ? errors.new_password_confirm[0] : errors.new_password_confirm}</Text>}
          </>
        )}

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          style={[styles.button, { backgroundColor: colors.primary }]}
          labelStyle={{ color: paperTheme.colors.onPrimary }}
        >
          {t('common.save')}
        </Button>
      </View>
      
      <ConfirmDialog
        visible={showConfirmDialog}
        title={t('common.confirm', 'Confirmar')}
        message={t('profile.confirmUpdateProfile', 'Deseja salvar as alterações do perfil?')}
        onConfirm={async () => {
          setShowConfirmDialog(false);
          await executeSubmit();
        }}
        onCancel={() => setShowConfirmDialog(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  divider: {
    marginVertical: 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  toggleButton: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    paddingVertical: 5,
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
    marginTop: -10,
    fontSize: 12,
  },
});

