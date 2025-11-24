import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import Toast from 'react-native-toast-message';

export default function RegisterScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { register } = useAuth();
  const { colors } = useTheme();
  
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: '',
    corporation_name: '',
    corporation_email: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.email) {
      newErrors.email = t('auth.fieldRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('auth.invalidEmail');
    }
    
    if (!formData.username) {
      newErrors.username = t('auth.fieldRequired');
    }
    
    if (!formData.first_name) {
      newErrors.first_name = t('auth.fieldRequired');
    }
    
    if (!formData.last_name) {
      newErrors.last_name = t('auth.fieldRequired');
    }
    
    if (!formData.password) {
      newErrors.password = t('auth.fieldRequired');
    } else if (formData.password.length < 8) {
      newErrors.password = t('auth.passwordMinLength');
    }
    
    if (!formData.password_confirm) {
      newErrors.password_confirm = t('auth.fieldRequired');
    } else if (formData.password !== formData.password_confirm) {
      newErrors.password_confirm = t('auth.passwordsDoNotMatch');
    }
    
    if (!formData.corporation_name) {
      newErrors.corporation_name = t('auth.fieldRequired');
    }
    
    if (!formData.corporation_email) {
      newErrors.corporation_email = t('auth.fieldRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.corporation_email)) {
      newErrors.corporation_email = t('auth.invalidEmail');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('auth.fillAllFields'),
      });
      return;
    }

    setLoading(true);
    setErrors({});
    
    try {
      await register(formData);
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: 'Cadastro realizado com sucesso',
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      let errorMessage = 'Erro ao cadastrar';
      const fieldErrors: { [key: string]: string } = {};
      
      if (error.response?.data) {
        const backendErrors = error.response.data;
        // Handle validation errors
        if (typeof backendErrors === 'object') {
          Object.keys(backendErrors).forEach((key) => {
            const errorValue = backendErrors[key];
            if (Array.isArray(errorValue)) {
              fieldErrors[key] = errorValue[0];
              errorMessage = errorValue[0];
            } else if (typeof errorValue === 'string') {
              fieldErrors[key] = errorValue;
              errorMessage = errorValue;
            }
          });
        } else if (typeof backendErrors === 'string') {
          errorMessage = backendErrors;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setErrors(fieldErrors);
      
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="headlineMedium" style={[styles.title, { color: colors.text }]}>
        {t('common.register')}
      </Text>
      
      <TextInput
        label={t('auth.email')}
        value={formData.email}
        onChangeText={(text) => {
          setFormData({ ...formData, email: text });
          if (errors.email) setErrors({ ...errors, email: '' });
        }}
        mode="outlined"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
        error={!!errors.email}
      />
      {errors.email && <Text style={[styles.errorText, { color: colors.error }]}>{errors.email}</Text>}
      
      <TextInput
        label={t('auth.username')}
        value={formData.username}
        onChangeText={(text) => {
          setFormData({ ...formData, username: text });
          if (errors.username) setErrors({ ...errors, username: '' });
        }}
        mode="outlined"
        style={styles.input}
        error={!!errors.username}
      />
      {errors.username && <Text style={[styles.errorText, { color: colors.error }]}>{errors.username}</Text>}
      
      <TextInput
        label={t('auth.firstName')}
        value={formData.first_name}
        onChangeText={(text) => {
          setFormData({ ...formData, first_name: text });
          if (errors.first_name) setErrors({ ...errors, first_name: '' });
        }}
        mode="outlined"
        style={styles.input}
        error={!!errors.first_name}
      />
      {errors.first_name && <Text style={[styles.errorText, { color: colors.error }]}>{errors.first_name}</Text>}
      
      <TextInput
        label={t('auth.lastName')}
        value={formData.last_name}
        onChangeText={(text) => {
          setFormData({ ...formData, last_name: text });
          if (errors.last_name) setErrors({ ...errors, last_name: '' });
        }}
        mode="outlined"
        style={styles.input}
        error={!!errors.last_name}
      />
      {errors.last_name && <Text style={[styles.errorText, { color: colors.error }]}>{errors.last_name}</Text>}
      
      <TextInput
        label={t('auth.password')}
        value={formData.password}
        onChangeText={(text) => {
          setFormData({ ...formData, password: text });
          if (errors.password) setErrors({ ...errors, password: '' });
        }}
        mode="outlined"
        secureTextEntry
        style={styles.input}
        error={!!errors.password}
      />
      {errors.password && <Text style={[styles.errorText, { color: colors.error }]}>{errors.password}</Text>}
      
      <TextInput
        label={t('auth.passwordConfirm')}
        value={formData.password_confirm}
        onChangeText={(text) => {
          setFormData({ ...formData, password_confirm: text });
          if (errors.password_confirm) setErrors({ ...errors, password_confirm: '' });
        }}
        mode="outlined"
        secureTextEntry
        style={styles.input}
        error={!!errors.password_confirm}
      />
      {errors.password_confirm && <Text style={[styles.errorText, { color: colors.error }]}>{errors.password_confirm}</Text>}
      
      <TextInput
        label={t('auth.corporationName')}
        value={formData.corporation_name}
        onChangeText={(text) => {
          setFormData({ ...formData, corporation_name: text });
          if (errors.corporation_name) setErrors({ ...errors, corporation_name: '' });
        }}
        mode="outlined"
        style={styles.input}
        error={!!errors.corporation_name}
      />
      {errors.corporation_name && <Text style={[styles.errorText, { color: colors.error }]}>{errors.corporation_name}</Text>}
      
      <TextInput
        label={t('auth.corporationEmail')}
        value={formData.corporation_email}
        onChangeText={(text) => {
          setFormData({ ...formData, corporation_email: text });
          if (errors.corporation_email) setErrors({ ...errors, corporation_email: '' });
        }}
        mode="outlined"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
        error={!!errors.corporation_email}
      />
      {errors.corporation_email && <Text style={[styles.errorText, { color: colors.error }]}>{errors.corporation_email}</Text>}
      
      <Button
        mode="contained"
        onPress={handleRegister}
        loading={loading}
        style={[styles.button, { backgroundColor: colors.primary }]}
        buttonColor={colors.primary}
      >
        {t('common.register')}
      </Button>
      
      <Button
        mode="text"
        onPress={() => navigation.navigate('Login')}
        style={styles.linkButton}
        textColor={colors.textSecondary}
      >
        {t('auth.alreadyHaveAccount')} {t('common.login')}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    marginBottom: 30,
    marginTop: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 5,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 10,
    marginLeft: 4,
  },
  button: {
    marginTop: 10,
    paddingVertical: 5,
  },
  linkButton: {
    marginTop: 10,
  },
});

