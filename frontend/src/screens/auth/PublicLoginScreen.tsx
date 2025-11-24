import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Text, Checkbox } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function PublicLoginScreen({ route, navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { login } = useAuth();
  
  // Get corporation code from route params or URL
  const corporationCode = route?.params?.corporationCode || 
                         (typeof window !== 'undefined' && window.location?.pathname?.match(/\/login\/(\d+)/)?.[1]) || 
                         '';
  const [corporationName, setCorporationName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCorp, setLoadingCorp] = useState(true);
  const [rememberUserCorp, setRememberUserCorp] = useState(false);
  const [rememberPassword, setRememberPassword] = useState(false);

  useEffect(() => {
    if (corporationCode) {
      loadCorporationInfo();
      loadRememberedData();
    } else {
      // If no corporation code, redirect to normal login
      navigation.replace('Login');
    }
  }, [corporationCode]);

  const loadRememberedData = async () => {
    try {
      const savedRememberUserCorp = await AsyncStorage.getItem('@remember_user_corp');
      const savedRememberPassword = await AsyncStorage.getItem('@remember_password');
      const savedEmail = await AsyncStorage.getItem('@remembered_email');
      const savedCorporationCode = await AsyncStorage.getItem('@remembered_corporation_code');
      const savedPassword = await AsyncStorage.getItem('@remembered_password');

      // Só carrega se o código da corporação salvo corresponder ao atual
      if (savedRememberUserCorp === 'true' && savedCorporationCode === corporationCode) {
        setRememberUserCorp(true);
        if (savedEmail) setEmail(savedEmail);
      }

      if (savedRememberPassword === 'true' && savedRememberUserCorp === 'true' && savedCorporationCode === corporationCode) {
        setRememberPassword(true);
        if (savedPassword) setPassword(savedPassword);
      }
    } catch (error) {
      console.error('Erro ao carregar dados salvos:', error);
    }
  };

  const saveRememberedData = async () => {
    try {
      if (rememberUserCorp) {
        await AsyncStorage.setItem('@remember_user_corp', 'true');
        await AsyncStorage.setItem('@remembered_email', email);
        await AsyncStorage.setItem('@remembered_corporation_code', corporationCode);
        
        if (rememberPassword) {
          await AsyncStorage.setItem('@remember_password', 'true');
          await AsyncStorage.setItem('@remembered_password', password);
        } else {
          await AsyncStorage.removeItem('@remember_password');
          await AsyncStorage.removeItem('@remembered_password');
        }
      } else {
        // Se não lembrar usuário, também não lembra senha
        await AsyncStorage.removeItem('@remember_user_corp');
        await AsyncStorage.removeItem('@remembered_email');
        await AsyncStorage.removeItem('@remembered_corporation_code');
        await AsyncStorage.removeItem('@remember_password');
        await AsyncStorage.removeItem('@remembered_password');
        setRememberPassword(false);
      }
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
    }
  };

  const loadCorporationInfo = async () => {
    try {
      setLoadingCorp(true);
      const response = await api.get(`/public/auth/login/${corporationCode}/`);
      setCorporationName(response.data.corporation.name);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: 'Corporação não encontrada',
      });
      // Redirect to normal login after 2 seconds
      setTimeout(() => {
        navigation.replace('Login');
      }, 2000);
    } finally {
      setLoadingCorp(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: 'Preencha email e senha',
      });
      return;
    }

    setLoading(true);
    try {
      await login(email, password, parseInt(corporationCode));
      
      // Salvar dados se as opções estiverem marcadas
      await saveRememberedData();
      
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: 'Login realizado com sucesso',
      });
    } catch (error: any) {
      let errorMessage = 'Erro ao fazer login';
      
      if (error.response?.data) {
        const errors = error.response.data;
        if (typeof errors === 'object') {
          const errorKeys = Object.keys(errors);
          if (errorKeys.length > 0) {
            const firstError = errors[errorKeys[0]];
            if (Array.isArray(firstError)) {
              errorMessage = firstError[0];
            } else if (typeof firstError === 'string') {
              errorMessage = firstError;
            }
          }
        } else if (typeof errors === 'string') {
          errorMessage = errors;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingCorp) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text variant="bodyLarge" style={{ color: colors.text }}>
          {t('common.loading')}...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {corporationName && (
        <View style={styles.corporationInfo}>
          <Text variant="headlineSmall" style={[styles.corporationName, { color: colors.primary }]}>
            {corporationName}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            Código: {corporationCode}
          </Text>
        </View>
      )}
      
      <Text variant="headlineMedium" style={[styles.title, { color: colors.text }]}>
        {t('common.login')}
      </Text>
      
      <TextInput
        label={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        mode="outlined"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      
      <TextInput
        label={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        mode="outlined"
        secureTextEntry
        style={styles.input}
      />
      
      <View style={styles.checkboxContainer}>
        <Checkbox.Item
          label="Lembrar usuário e corporação"
          status={rememberUserCorp ? 'checked' : 'unchecked'}
          onPress={() => {
            const newValue = !rememberUserCorp;
            setRememberUserCorp(newValue);
            if (!newValue) {
              setRememberPassword(false);
            }
          }}
          labelStyle={{ color: colors.text }}
        />
        <Checkbox.Item
          label="Lembrar senha"
          status={rememberPassword ? 'checked' : 'unchecked'}
          onPress={() => {
            if (rememberUserCorp) {
              setRememberPassword(!rememberPassword);
            }
          }}
          disabled={!rememberUserCorp}
          labelStyle={{ color: rememberUserCorp ? colors.text : colors.textSecondary }}
        />
      </View>
      
      <Button
        mode="contained"
        onPress={handleLogin}
        loading={loading}
        style={[styles.button, { backgroundColor: colors.primary }]}
        buttonColor={colors.primary}
      >
        {t('common.login')}
      </Button>
      
      <Button
        mode="text"
        onPress={() => navigation.navigate('ForgotPassword', { corporationCode })}
        style={styles.linkButton}
        textColor={colors.textSecondary}
      >
        {t('auth.forgotPassword')}
      </Button>
      
      <Button
        mode="text"
        onPress={() => navigation.navigate('Login')}
        style={styles.linkButton}
        textColor={colors.textSecondary}
      >
        Login com outro código
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  corporationInfo: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
  },
  corporationName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  title: {
    marginBottom: 30,
    marginTop: 10,
    textAlign: 'center',
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    paddingVertical: 5,
  },
  linkButton: {
    marginTop: 10,
  },
  checkboxContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
});

