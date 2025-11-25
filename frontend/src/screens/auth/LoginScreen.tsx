import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Text, Checkbox } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import Toast from 'react-native-toast-message';

export default function LoginScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [corporationCode, setCorporationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [rememberUserCorp, setRememberUserCorp] = useState(false);
  const [rememberPassword, setRememberPassword] = useState(false);

  // Carregar dados salvos ao montar o componente
  useEffect(() => {
    loadRememberedData();
  }, []);

  const loadRememberedData = async () => {
    try {
      const savedRememberUserCorp = await AsyncStorage.getItem('@remember_user_corp');
      const savedRememberPassword = await AsyncStorage.getItem('@remember_password');
      const savedEmail = await AsyncStorage.getItem('@remembered_email');
      const savedCorporationCode = await AsyncStorage.getItem('@remembered_corporation_code');
      const savedPassword = await AsyncStorage.getItem('@remembered_password');

      if (savedRememberUserCorp === 'true') {
        setRememberUserCorp(true);
        if (savedEmail) setEmail(savedEmail);
        if (savedCorporationCode) setCorporationCode(savedCorporationCode);
      }

      if (savedRememberPassword === 'true' && savedRememberUserCorp === 'true') {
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

  const handleLogin = async () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!email) {
      newErrors.email = 'Email é obrigatório';
    }
    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    }
    if (!corporationCode) {
      newErrors.corporationCode = 'Código da corporação é obrigatório';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: 'Preencha todos os campos',
      });
      return;
    }

    setLoading(true);
    setErrors({});
    
    try {
      console.log('LoginScreen - Tentando fazer login...', { email, corporationCode });
      await login(email, password, parseInt(corporationCode));
      console.log('LoginScreen - Login bem-sucedido! Redirecionando...');
      
      // Salvar dados se as opções estiverem marcadas
      await saveRememberedData();
      
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: 'Login realizado com sucesso',
      });
      
      console.log('LoginScreen - Toast mostrado, aguardando redirecionamento...');
    } catch (error: any) {
      console.error('LoginScreen - ERRO no login:', error);
      console.error('LoginScreen - Erro response:', error.response);
      console.error('LoginScreen - Erro response data:', error.response?.data);
      let errorMessage = 'Erro ao fazer login';
      
      if (error.response?.data) {
        const backendErrors = error.response.data;
        if (typeof backendErrors === 'object') {
          Object.keys(backendErrors).forEach((key) => {
            const errorValue = backendErrors[key];
            if (Array.isArray(errorValue)) {
              setErrors({ ...errors, [key]: errorValue[0] });
              errorMessage = errorValue[0];
            } else if (typeof errorValue === 'string') {
              setErrors({ ...errors, [key]: errorValue });
              errorMessage = errorValue;
            }
          });
        } else if (typeof backendErrors === 'string') {
          errorMessage = backendErrors;
        }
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

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="headlineMedium" style={[styles.title, { color: colors.text }]}>
        {t('common.welcome')}
      </Text>
      
      <TextInput
        label={t('auth.email')}
        value={email}
        onChangeText={(text) => {
          setEmail(text);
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
        label={t('auth.password')}
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password) setErrors({ ...errors, password: '' });
        }}
        mode="outlined"
        secureTextEntry
        style={styles.input}
        error={!!errors.password}
      />
      {errors.password && <Text style={[styles.errorText, { color: colors.error }]}>{errors.password}</Text>}
      
      <TextInput
        label={t('auth.corporationCode')}
        value={corporationCode}
        onChangeText={(text) => {
          setCorporationCode(text);
          if (errors.corporationCode) setErrors({ ...errors, corporationCode: '' });
        }}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        error={!!errors.corporationCode}
      />
      {errors.corporationCode && <Text style={[styles.errorText, { color: colors.error }]}>{errors.corporationCode}</Text>}
      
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
        onPress={() => navigation.navigate('ForgotPassword')}
        style={styles.linkButton}
        textColor={colors.textSecondary}
      >
        {t('auth.forgotPassword')}
      </Button>
      
      <Button
        mode="text"
        onPress={() => navigation.navigate('Register')}
        style={styles.linkButton}
        textColor={colors.textSecondary}
      >
        {t('common.register')}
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
  checkboxContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
});

