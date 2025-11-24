import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Text, Switch, useTheme as usePaperTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function CreateUserScreen({ navigation, route }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user: currentUser } = useAuth();
  const paperTheme = usePaperTheme();
  const userId = route?.params?.userId;
  const isEditing = !!userId;
  
  // Check if current user is admin
  const isSystemAdmin = currentUser?.is_superuser || currentUser?.is_staff;
  const isCorpAdmin = currentUser?.corporations?.some((corp: any) => corp.is_admin === true) || false;
  const isAdmin = isSystemAdmin || isCorpAdmin;
  
  // Allow editing only if current user is admin
  const canEdit = !isEditing || isAdmin;

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: '',
    is_active: true,
    is_admin: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  React.useEffect(() => {
    if (isEditing) {
      loadUser();
    }
  }, [isEditing]);

  const loadUser = async () => {
    try {
      const response = await api.get(`/corporations/users/${userId}/`);
      setFormData({
        email: response.data.email || '',
        username: response.data.username || '',
        first_name: response.data.first_name || '',
        last_name: response.data.last_name || '',
        password: '',
        password_confirm: '',
        is_active: response.data.is_active ?? true,
        is_admin: response.data.is_admin ?? false,
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.detail || t('common.errorLoadingData'),
      });
    }
  };

  const handleSubmit = async () => {
    // Validation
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
    if (!isEditing && !formData.password) {
      setErrors({ password: t('auth.fieldRequired') });
      return;
    }
    if (formData.password && formData.password !== formData.password_confirm) {
      setErrors({ password_confirm: t('auth.passwordsDoNotMatch') });
      return;
    }

    // Mostrar diálogo de confirmação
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
        is_active: formData.is_active,
        is_admin: formData.is_admin,
      };

      // Only include password if provided (for new users or password change)
      if (formData.password) {
        payload.password = formData.password;
      }

      if (isEditing) {
        await api.patch(`/corporations/users/${userId}/`, payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.userUpdated'),
        });
      } else {
        await api.post('/corporations/users/', payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.userCreated'),
        });
      }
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
          editable={canEdit}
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
          editable={canEdit}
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
          editable={canEdit}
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
          editable={canEdit}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.last_name && <Text style={styles.errorText}>{Array.isArray(errors.last_name) ? errors.last_name[0] : errors.last_name}</Text>}

        {!isEditing && (
          <>
            <TextInput
              label={t('auth.password')}
              value={formData.password}
              onChangeText={(text) => {
                setFormData({ ...formData, password: text });
                setErrors({ ...errors, password: undefined });
              }}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              error={!!errors.password}
              theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
            />
            {errors.password && <Text style={styles.errorText}>{Array.isArray(errors.password) ? errors.password[0] : errors.password}</Text>}

            <TextInput
              label={t('auth.passwordConfirm')}
              value={formData.password_confirm}
              onChangeText={(text) => {
                setFormData({ ...formData, password_confirm: text });
                setErrors({ ...errors, password_confirm: undefined });
              }}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              error={!!errors.password_confirm}
              theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
            />
            {errors.password_confirm && <Text style={styles.errorText}>{Array.isArray(errors.password_confirm) ? errors.password_confirm[0] : errors.password_confirm}</Text>}
          </>
        )}

        <View style={styles.switchContainer}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>
            {t('common.active')}
          </Text>
          <Switch
            value={formData.is_active}
            onValueChange={(value) => setFormData({ ...formData, is_active: value })}
            disabled={!canEdit}
            color={colors.primary}
          />
        </View>

        <View style={styles.switchContainer}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>
            {t('admin.isAdmin')}
          </Text>
          <Switch
            value={formData.is_admin}
            onValueChange={(value) => setFormData({ ...formData, is_admin: value })}
            disabled={!canEdit}
            color={colors.primary}
          />
        </View>

        {isEditing && !canEdit && (
          <View style={[styles.infoBox, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {t('admin.userEditNotAllowed', 'A edição de usuários não é permitida. Esta tela é apenas para visualização.')}
            </Text>
          </View>
        )}

        {canEdit && (
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            style={[styles.button, { backgroundColor: colors.primary }]}
            labelStyle={{ color: colors.onPrimary }}
          >
            {isEditing ? t('common.save') : t('common.create')}
          </Button>
        )}
      </View>
      
      <ConfirmDialog
        visible={showConfirmDialog}
        title={t('common.confirm', 'Confirmar')}
        message={isEditing 
          ? t('admin.confirmUpdateUser', 'Deseja salvar as alterações deste usuário?')
          : t('admin.confirmCreateUser', 'Deseja criar este usuário?')}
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
  input: {
    marginBottom: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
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
  infoBox: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    marginTop: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});

