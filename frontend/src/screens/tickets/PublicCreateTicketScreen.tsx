import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Modal } from 'react-native';
import { 
  TextInput, Button, Text, IconButton,
  useTheme as usePaperTheme 
} from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import RichTextEditor from '../../components/RichTextEditor';
import ConfirmDialog from '../../components/ConfirmDialog';
import HtmlRenderer from '../../components/HtmlRenderer';

export default function PublicCreateTicketScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const paperTheme = usePaperTheme();
  const navigation = useNavigation();
  const route = useRoute();
  
  // Get public_link from route params or URL
  const publicLink = route?.params?.publicLink || 
                    (typeof window !== 'undefined' && window.location?.pathname?.match(/\/tickets\/create\/([^\/]+)/)?.[1]) || 
                    '';
  
  // Form data
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    title: '',
    description: '',
  });
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showProductDescriptionModal, setShowProductDescriptionModal] = useState(false);
  
  // Product data
  const [product, setProduct] = useState<any>(null);
  const [corporationName, setCorporationName] = useState('');
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    if (publicLink) {
      loadProduct();
    } else {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('tickets.invalidLink', 'Link inválido'),
      });
      // Redirect to home or show error
    }
  }, [publicLink]);

  useEffect(() => {
    if (product && product.template) {
      setFormData(prev => ({ 
        ...prev, 
        description: product.template,
        title: product.name || ''
      }));
    }
  }, [product]);

  const loadProduct = async () => {
    try {
      setLoadingProduct(true);
      const response = await api.get(`/public/tickets/product/${publicLink}/`);
      setProduct(response.data);
      // Corporation name will come from product if needed
    } catch (error: any) {
      console.error('Error loading product:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || t('tickets.errorLoadingProduct', 'Erro ao carregar produto'),
      });
      // Could redirect to error page
    } finally {
      setLoadingProduct(false);
    }
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/tickets/upload-file/', formData);
      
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

  const handleSubmit = async () => {
    // Validation
    setErrors({});
    let hasErrors = false;

    if (!formData.customer_name || !formData.customer_name.trim()) {
      setErrors((prev: any) => ({ ...prev, customer_name: t('auth.fieldRequired') }));
      hasErrors = true;
    }

    if (!formData.customer_email || !formData.customer_email.trim()) {
      setErrors((prev: any) => ({ ...prev, customer_email: t('auth.fieldRequired') }));
      hasErrors = true;
    } else if (!/\S+@\S+\.\S+/.test(formData.customer_email)) {
      setErrors((prev: any) => ({ ...prev, customer_email: t('auth.invalidEmail') }));
      hasErrors = true;
    }

    if (!formData.title || !formData.title.trim()) {
      setErrors((prev: any) => ({ ...prev, title: t('tickets.titleRequired', 'O título é obrigatório') }));
      hasErrors = true;
    }

    if (!hasHtmlContent(formData.description)) {
      setErrors((prev: any) => ({ ...prev, description: t('auth.fieldRequired') }));
      hasErrors = true;
    }

    if (hasErrors) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('auth.fillAllFields'),
      });
      return;
    }

    // Mostrar diálogo de confirmação
    setShowConfirmDialog(true);
  };

  const executeSubmit = async () => {
    setLoading(true);
    
    const payload: any = {
      customer_name: formData.customer_name,
      customer_email: formData.customer_email,
      customer_phone: formData.customer_phone || '',
      description: formData.description,
    };

    try {
      await api.post(`/public/tickets/create/${publicLink}/`, payload);
      
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('tickets.ticketCreatedPublic', 'Ticket criado com sucesso! Você receberá um email de confirmação.'),
      });

      // Limpar formulário
      setFormData({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        title: product?.name || '',
        description: product?.template || '',
      });
      setErrors({});
      
      // Opcional: redirecionar para página de sucesso ou manter na tela
      // navigation.navigate('TicketSuccess');
    } catch (error: any) {
      console.error('Error creating ticket:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || error.response?.data?.detail || t('common.errorSavingData'),
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingProduct) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>{t('common.loading')}</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.error }}>{t('tickets.productNotFound', 'Produto não encontrado')}</Text>
        <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 20 }}
        >
          {t('common.back')}
        </Button>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text variant="headlineSmall" style={[styles.title, { color: colors.text }]}>
          {t('tickets.createPublic', 'Abrir Chamado')}
        </Text>
        {product.name && (
          <Text variant="bodyMedium" style={[styles.subtitle, { color: colors.textSecondary }]}>
            {product.name}
          </Text>
        )}
      </View>

      {/* Product Description Button */}
      {product.description && (
        <View style={styles.descriptionButtonContainer}>
          <Button
            mode="outlined"
            icon="information"
            onPress={() => setShowProductDescriptionModal(true)}
            style={{ borderColor: colors.primary }}
            textColor={colors.primary}
          >
            {t('tickets.productDescription', 'Ver descrição do produto')}
          </Button>
        </View>
      )}

      {/* Customer Information Section */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.customerInfo', 'Informações do Cliente')}
      </Text>
      
      <TextInput
        label={t('tickets.customerName') + ' *'}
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
      {errors.customer_name && <Text style={[styles.errorText, { color: colors.error }]}>{errors.customer_name}</Text>}
      
      <TextInput
        label={t('tickets.customerEmail') + ' *'}
        value={formData.customer_email}
        onChangeText={(text) => {
          setFormData({ ...formData, customer_email: text });
          setErrors({ ...errors, customer_email: undefined });
        }}
        mode="outlined"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
        error={!!errors.customer_email}
        theme={{ colors: { primary: colors.primary } }}
      />
      {errors.customer_email && <Text style={[styles.errorText, { color: colors.error }]}>{errors.customer_email}</Text>}
      
      <TextInput
        label={t('tickets.customerPhone')}
        value={formData.customer_phone}
        onChangeText={(text) => {
          setFormData({ ...formData, customer_phone: text });
        }}
        mode="outlined"
        keyboardType="phone-pad"
        style={styles.input}
        theme={{ colors: { primary: colors.primary } }}
      />

      {/* Ticket Information Section */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.ticketInfo', 'Informações do Chamado')}
      </Text>

      <TextInput
        label={t('tickets.title') + ' *'}
        value={formData.title}
        onChangeText={(text) => {
          setFormData({ ...formData, title: text });
          setErrors({ ...errors, title: undefined });
        }}
        mode="outlined"
        style={styles.input}
        error={!!errors.title}
        theme={{ colors: { primary: colors.primary } }}
        placeholder={t('tickets.titlePlaceholder', 'Digite o título do chamado')}
      />
      {errors.title && <Text style={[styles.errorText, { color: colors.error }]}>{errors.title}</Text>}

      <Text variant="bodyMedium" style={[styles.label, { color: colors.text, marginTop: 16, marginBottom: 10 }]}>
        {t('tickets.description') + ' *'}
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
      {errors.description && <Text style={[styles.errorText, { color: colors.error }]}>{errors.description}</Text>}

      <Button
        mode="contained"
        onPress={handleSubmit}
        loading={loading}
        disabled={loading}
        style={[styles.submitButton, { backgroundColor: colors.primary }]}
        labelStyle={{ color: '#FFFFFF' }}
      >
        {t('tickets.createTicket', 'Criar Chamado')}
      </Button>

      {/* Product Description Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showProductDescriptionModal}
        onRequestClose={() => setShowProductDescriptionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text variant="titleLarge" style={{ color: colors.text }}>
                {product?.name || t('tickets.productDescription')}
              </Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowProductDescriptionModal(false)}
                iconColor={colors.text}
              />
            </View>
            <ScrollView style={styles.modalBody}>
              {product?.description ? (
                <HtmlRenderer html={product.description} />
              ) : (
                <Text style={{ color: colors.textSecondary }}>
                  {t('tickets.noProductDescription')}
                </Text>
              )}
            </ScrollView>
            <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
              <Button
                mode="contained"
                onPress={() => setShowProductDescriptionModal(false)}
                style={{ backgroundColor: colors.primary }}
                labelStyle={{ color: colors.onPrimary }}
              >
                {t('common.close')}
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={showConfirmDialog}
        title={t('common.confirm', 'Confirmar')}
        message={t('tickets.confirmCreateTicket', 'Deseja criar este chamado?')}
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
    padding: 20,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginTop: 4,
  },
  descriptionButtonContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 12,
  },
  label: {
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    marginTop: -12,
    marginBottom: 12,
    marginLeft: 12,
  },
  submitButton: {
    marginTop: 24,
    marginBottom: 32,
    paddingVertical: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 600,
    maxHeight: '80%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalBody: {
    padding: 16,
    maxHeight: '60%',
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
});

