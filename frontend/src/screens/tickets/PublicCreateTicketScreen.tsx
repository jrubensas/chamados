import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { TextInput, Button, Text, Card } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import RichTextEditor from '../../components/RichTextEditor';

// API Base URL sem autenticação
const API_BASE_URL = 'http://172.22.229.33:8000/api/v1';

export default function PublicCreateTicketScreen({ route }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  
  // Extrair corporationCode de diferentes formas (route.params, URL, etc)
  let corporationCode = route?.params?.corporationCode;
  
  // Se não estiver em route.params, tentar extrair da URL
  if (!corporationCode && typeof window !== 'undefined') {
    const pathMatch = window.location.pathname.match(/\/create-ticket\/(\d+)/);
    const hashMatch = window.location.hash.match(/\/create-ticket\/(\d+)/);
    corporationCode = pathMatch?.[1] || hashMatch?.[1];
  }
  
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    title: '',
    description: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [loadingCorporation, setLoadingCorporation] = useState(true);
  const [corporation, setCorporation] = useState<any>(null);
  const [errors, setErrors] = useState<any>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    console.log('PublicCreateTicketScreen - corporationCode:', corporationCode);
    console.log('PublicCreateTicketScreen - route.params:', route?.params);
    
    if (corporationCode) {
      loadCorporation();
    } else {
      setLoadingCorporation(false);
      console.error('Corporation code not found');
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('tickets.corporationCodeRequired', 'Código da corporação é obrigatório'),
      });
    }
  }, [corporationCode]);

  const loadCorporation = async () => {
    try {
      setLoadingCorporation(true);
      console.log('Loading corporation with code:', corporationCode);
      console.log('API URL:', `${API_BASE_URL}/public/auth/login/${corporationCode}/`);
      
      const response = await axios.get(`${API_BASE_URL}/public/auth/login/${corporationCode}/`);
      console.log('Corporation response:', response.data);
      
      // O endpoint retorna {corporation: {...}}
      if (response.data && response.data.corporation) {
        setCorporation(response.data.corporation);
        console.log('Corporation loaded:', response.data.corporation);
      } else if (response.data) {
        // Fallback caso o formato seja diferente
        setCorporation(response.data);
        console.log('Corporation loaded (fallback):', response.data);
      } else {
        throw new Error('Resposta vazia do servidor');
      }
    } catch (error: any) {
      console.error('Error loading corporation:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);
      
      const errorMessage = error.response?.data?.error || 
                          error.message || 
                          t('tickets.corporationNotFound', 'Corporação não encontrada');
      
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: errorMessage,
      });
    } finally {
      setLoadingCorporation(false);
    }
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API_BASE_URL}/public/tickets/upload-file/`, formData, {
        headers: {
          'X-Corporation-Code': corporationCode,
        },
      });
      
      if (!response.data || !response.data.url) {
        throw new Error('Resposta do servidor não contém URL do arquivo');
      }
      
      return response.data.url;
    } catch (error: any) {
      console.error('Error uploading file:', error);
      const errorMessage = error.response?.data?.error || error.message || t('common.errorUploadingFile');
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: errorMessage,
      });
      throw error;
    }
  };

  const hasHtmlContent = (html: string): boolean => {
    if (!html || !html.trim()) return false;
    const textContent = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
    return textContent.length > 0;
  };

  const validateForm = () => {
    const newErrors: any = {};
    
    if (!formData.customer_name.trim()) {
      newErrors.customer_name = t('auth.fieldRequired');
    }
    
    if (!formData.customer_email.trim()) {
      newErrors.customer_email = t('auth.fieldRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.customer_email)) {
      newErrors.customer_email = t('auth.invalidEmail');
    }
    
    if (!formData.title.trim()) {
      newErrors.title = t('auth.fieldRequired');
    }
    
    if (!hasHtmlContent(formData.description)) {
      newErrors.description = t('auth.fieldRequired');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }
    setShowConfirmDialog(true);
  };

  const executeSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone || '',
        title: formData.title,
        description: formData.description,
      };

      const response = await axios.post(
        `${API_BASE_URL}/public/tickets/create/${corporationCode}/`,
        payload,
        {
          headers: {
            'X-Corporation-Code': corporationCode,
          },
        }
      );

      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('tickets.ticketCreatedSuccess', 'Ticket criado com sucesso! Número: {ticketNumber}', {
          ticketNumber: response.data.ticket_number,
        }),
      });

      // Limpar formulário
      setFormData({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        title: '',
        description: '',
      });
      setErrors({});
    } catch (error: any) {
      console.error('Error creating ticket:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || error.response?.data?.detail || t('common.errorSavingData'),
      });
    } finally {
      setSubmitting(false);
      setShowConfirmDialog(false);
    }
  };

  if (loadingCorporation) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          {t('common.loading')}
        </Text>
      </View>
    );
  }

  if (!corporation && !loadingCorporation) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {t('tickets.corporationNotFound', 'Corporação não encontrada')}
        </Text>
        {corporationCode && (
          <Text style={[styles.errorText, { color: colors.textSecondary, marginTop: 8 }]}>
            Código: {corporationCode}
          </Text>
        )}
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Card style={[styles.headerCard, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <Text variant="headlineSmall" style={{ color: colors.text, marginBottom: 8 }}>
            {corporation?.name || 'Corporação'}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
            {t('tickets.createPublicTicket', 'Criar Novo Ticket')}
          </Text>
        </Card.Content>
      </Card>

      <View style={styles.form}>
        <TextInput
          label={t('tickets.customerName', 'Nome Completo')}
          value={formData.customer_name}
          onChangeText={(text) => {
            setFormData({ ...formData, customer_name: text });
            setErrors({ ...errors, customer_name: undefined });
          }}
          mode="outlined"
          style={styles.input}
          error={!!errors.customer_name}
          theme={{ colors: { primary: colors.primary } }}
        />
        {errors.customer_name && (
          <Text style={[styles.errorText, { color: colors.error }]}>{errors.customer_name}</Text>
        )}

        <TextInput
          label={t('tickets.customerEmail', 'Email')}
          value={formData.customer_email}
          onChangeText={(text) => {
            setFormData({ ...formData, customer_email: text });
            setErrors({ ...errors, customer_email: undefined });
          }}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          error={!!errors.customer_email}
          theme={{ colors: { primary: colors.primary } }}
        />
        {errors.customer_email && (
          <Text style={[styles.errorText, { color: colors.error }]}>{errors.customer_email}</Text>
        )}

        <TextInput
          label={t('tickets.customerPhone', 'Telefone')}
          value={formData.customer_phone}
          onChangeText={(text) => {
            setFormData({ ...formData, customer_phone: text });
          }}
          mode="outlined"
          style={styles.input}
          keyboardType="phone-pad"
          theme={{ colors: { primary: colors.primary } }}
        />

        <TextInput
          label={t('tickets.title', 'Título')}
          value={formData.title}
          onChangeText={(text) => {
            setFormData({ ...formData, title: text });
            setErrors({ ...errors, title: undefined });
          }}
          mode="outlined"
          style={styles.input}
          error={!!errors.title}
          theme={{ colors: { primary: colors.primary } }}
        />
        {errors.title && (
          <Text style={[styles.errorText, { color: colors.error }]}>{errors.title}</Text>
        )}

        <Text variant="bodyMedium" style={[styles.label, { color: colors.text, marginTop: 16, marginBottom: 8 }]}>
          {t('tickets.description', 'Descrição')}
        </Text>
        <RichTextEditor
          value={formData.description}
          onChange={(html) => {
            setFormData({ ...formData, description: html });
            setErrors({ ...errors, description: undefined });
          }}
          placeholder={t('tickets.descriptionPlaceholder', 'Descreva seu problema ou solicitação...')}
          onFileUpload={handleFileUpload}
        />
        {errors.description && (
          <Text style={[styles.errorText, { color: colors.error }]}>{errors.description}</Text>
        )}

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={submitting}
          disabled={submitting}
          style={[styles.submitButton, { backgroundColor: colors.primary }]}
          labelStyle={{ color: '#FFFFFF' }}
        >
          {t('tickets.createTicket', 'Criar Ticket')}
        </Button>
      </View>

      {/* Confirmação Dialog usando componente nativo para web */}
      {showConfirmDialog && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text variant="titleLarge" style={{ color: colors.text, marginBottom: 16 }}>
              {t('common.confirm', 'Confirmar')}
            </Text>
            <Text style={{ color: colors.text, marginBottom: 24 }}>
              {t('tickets.confirmCreatePublicTicket', 'Deseja criar este ticket?')}
            </Text>
            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setShowConfirmDialog(false)}
                style={styles.modalButton}
              >
                {t('common.cancel')}
              </Button>
              <Button
                mode="contained"
                onPress={executeSubmit}
                loading={submitting}
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                labelStyle={{ color: '#FFFFFF' }}
              >
                {t('common.confirm')}
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  headerCard: {
    marginBottom: 24,
    elevation: 2,
  },
  form: {
    marginBottom: 32,
  },
  input: {
    marginBottom: 8,
  },
  label: {
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 16,
  },
  submitButton: {
    marginTop: 24,
    marginBottom: 16,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    padding: 24,
    borderRadius: 8,
    width: '90%',
    maxWidth: 400,
    elevation: 5,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalButton: {
    minWidth: 100,
  },
});

