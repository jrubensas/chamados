import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function ForgotPasswordScreen({ navigation }: any) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [corporationCode, setCorporationCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setLoading(true);
    try {
      await api.post('/auth/password-reset/', {
        email,
        corporation_code: parseInt(corporationCode),
      });
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: 'Email de recuperação enviado',
      });
      navigation.navigate('Login');
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || 'Erro ao enviar email',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        {t('auth.resetPassword')}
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
        label={t('auth.corporationCode')}
        value={corporationCode}
        onChangeText={setCorporationCode}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
      />
      
      <Button
        mode="contained"
        onPress={handleReset}
        loading={loading}
        style={styles.button}
      >
        Enviar
      </Button>
      
      <Button
        mode="text"
        onPress={() => navigation.navigate('Login')}
        style={styles.linkButton}
      >
        Voltar ao login
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    marginBottom: 30,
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
});


