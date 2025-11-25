import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { TextInput, Button, Text, Card, IconButton, Divider, Menu, Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { changeLanguage, getCurrentLanguage } from '../../i18n';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import RichTextEditor from '../../components/RichTextEditor';
import HtmlRenderer from '../../components/HtmlRenderer';

// API Base URL sem autenticação
const API_BASE_URL = 'http://172.22.229.33:8000/api/v1';

// Função helper para extrair parâmetros da URL
const getUrlParams = () => {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
  return {
    lang: params.get('lang') || hashParams.get('lang'),
    theme: params.get('theme') || hashParams.get('theme'),
  };
};

export default function PublicCreateTicketScreen({ route }: any) {
  const { t, i18n } = useTranslation();
  const { colors, isDark, setTheme, toggleTheme } = useTheme();
  
  // Extrair corporationCode de diferentes formas (route.params, URL, etc)
  let corporationCode = route?.params?.corporationCode;
  
  // Se não estiver em route.params, tentar extrair da URL
  if (!corporationCode && typeof window !== 'undefined') {
    const pathMatch = window.location.pathname.match(/\/create-ticket\/(\d+)/);
    const hashMatch = window.location.hash.match(/\/create-ticket\/(\d+)/);
    corporationCode = pathMatch?.[1] || hashMatch?.[1];
  }
  
  // Extrair parâmetros de idioma e tema da URL
  const urlParams = getUrlParams();
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    return urlParams.lang || getCurrentLanguage();
  });
  const [languageMenuVisible, setLanguageMenuVisible] = useState(false);
  
  // Aplicar idioma e tema da URL ao carregar
  useEffect(() => {
    if (urlParams.lang) {
      changeLanguage(urlParams.lang);
      setSelectedLanguage(urlParams.lang);
    }
    if (urlParams.theme) {
      setTheme(urlParams.theme === 'dark');
    }
  }, []);

  // Atualizar URL quando idioma ou tema mudarem
  const updateUrlParams = (lang?: string, theme?: string) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (lang) params.set('lang', lang);
    if (theme) params.set('theme', theme);
    const newUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState({}, '', newUrl);
  };

  const handleLanguageChange = (lang: string) => {
    changeLanguage(lang);
    setSelectedLanguage(lang);
    setLanguageMenuVisible(false);
    updateUrlParams(lang, undefined);
  };

  const handleThemeChange = (dark: boolean) => {
    setTheme(dark);
    updateUrlParams(undefined, dark ? 'dark' : 'light');
  };

  const languages = [
    { code: 'pt-BR', label: 'Português' },
    { code: 'en-US', label: 'English' },
    { code: 'fr-FR', label: 'Français' },
  ];
  
  // Form data
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    category_id: null as number | null,
    product_id: null as number | null,
    title: '',
    description: '',
  });
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [loadingCorporation, setLoadingCorporation] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [corporation, setCorporation] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [errors, setErrors] = useState<any>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showProductDescriptionModal, setShowProductDescriptionModal] = useState(false);
  
  // Dropdown states for category and product
  const [categoryDropdownVisible, setCategoryDropdownVisible] = useState(false);
  const [productDropdownVisible, setProductDropdownVisible] = useState(false);
  
  // Search states for category and product filtering
  const [categorySearch, setCategorySearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  
  // Refs for measuring dropdown position
  const categoryInputRef = useRef<View>(null);
  const productInputRef = useRef<View>(null);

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

  useEffect(() => {
    if (formData.category_id && corporation) {
      loadProducts(formData.category_id);
    } else {
      setProducts([]);
      setFormData(prev => ({ ...prev, product_id: null, description: '' }));
      setProductSearch('');
    }
  }, [formData.category_id, corporation]);

  useEffect(() => {
    if (formData.product_id) {
      const product = products.find(p => p.id === formData.product_id);
      if (product && product.template) {
        setFormData(prev => ({ 
          ...prev, 
          description: product.template
        }));
      }
    }
  }, [formData.product_id, products]);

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
        // Carregar categorias após carregar corporação
        loadCategories();
      } else if (response.data) {
        // Fallback caso o formato seja diferente
        setCorporation(response.data);
        console.log('Corporation loaded (fallback):', response.data);
        loadCategories();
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
      setLoadingCorporation(false);
    }
  };

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await axios.get(`${API_BASE_URL}/public/tickets/product-categories/${corporationCode}/`);
      console.log('Categories response:', response.data);
      setCategories(response.data.filter((c: any) => c.is_active));
    } catch (error: any) {
      console.error('Error loading categories:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || t('common.errorLoadingData'),
      });
    } finally {
      setLoadingCategories(false);
      setLoadingCorporation(false);
    }
  };

  const loadProducts = async (categoryId: number) => {
    try {
      setLoadingProducts(true);
      const response = await axios.get(`${API_BASE_URL}/public/tickets/products/${corporationCode}/?category=${categoryId}`);
      console.log('Products response:', response.data);
      setProducts(response.data.filter((p: any) => p.is_active));
    } catch (error: any) {
      console.error('Error loading products:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || t('common.errorLoadingData'),
      });
    } finally {
      setLoadingProducts(false);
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

  // Filter categories based on search
  const filteredCategories = categorySearch
    ? categories.filter((category) =>
        category.name.toLowerCase().includes(categorySearch.toLowerCase())
      )
    : categories;

  // Filter products based on search
  const filteredProducts = productSearch
    ? products.filter((product) =>
        product.name.toLowerCase().includes(productSearch.toLowerCase())
      )
    : products;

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

      // Se tiver produto selecionado, enviar
      if (formData.product_id) {
        payload.product_id = formData.product_id;
      }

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
        category_id: null,
        product_id: null,
        title: '',
        description: '',
      });
      setErrors({});
      setCategorySearch('');
      setProductSearch('');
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

  const selectedCategory = categories.find(c => c.id === formData.category_id);
  const selectedProduct = products.find(p => p.id === formData.product_id);

  if (loadingCorporation || loadingCategories) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          {t('common.loading')}
        </Text>
      </View>
    );
  }

  if (!corporation && !loadingCorporation && !loadingCategories) {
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
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card style={[styles.headerCard, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <View style={styles.headerRow}>
            <View style={styles.headerContent}>
              <Text variant="headlineSmall" style={{ color: colors.text, marginBottom: 8 }}>
                {corporation?.name || 'Corporação'}
              </Text>
              <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
                {t('tickets.createPublicTicket', 'Criar Novo Ticket')}
              </Text>
            </View>
            <View style={styles.settingsContainer}>
              {/* Idioma */}
              <Menu
                visible={languageMenuVisible}
                onDismiss={() => setLanguageMenuVisible(false)}
                anchor={
                  <Button
                    mode="outlined"
                    onPress={() => setLanguageMenuVisible(true)}
                    icon="translate"
                    compact
                    style={styles.settingsButton}
                    labelStyle={{ fontSize: 12 }}
                  >
                    {languages.find(l => l.code === selectedLanguage)?.label || 'PT'}
                  </Button>
                }
              >
                {languages.map((lang) => (
                  <Menu.Item
                    key={lang.code}
                    onPress={() => handleLanguageChange(lang.code)}
                    title={lang.label}
                    titleStyle={{
                      color: selectedLanguage === lang.code ? colors.primary : colors.text,
                    }}
                  />
                ))}
              </Menu>
              
              {/* Tema */}
              <IconButton
                icon={isDark ? 'weather-night' : 'weather-sunny'}
                size={24}
                iconColor={colors.primary}
                onPress={() => handleThemeChange(!isDark)}
                style={styles.themeButton}
              />
            </View>
          </View>
        </Card.Content>
      </Card>

      <Divider style={styles.divider} />

      {/* Customer Information Section */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.customerInfo')}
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
      {errors.customer_name && (
        <Text style={[styles.errorText, { color: colors.error }]}>{errors.customer_name}</Text>
      )}
      
      <TextInput
        label={t('tickets.customerEmail') + ' *'}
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
        label={t('tickets.customerPhone')}
        value={formData.customer_phone}
        onChangeText={(text) => {
          setFormData({ ...formData, customer_phone: text });
        }}
        mode="outlined"
        style={styles.input}
        keyboardType="phone-pad"
        theme={{ colors: { primary: colors.primary } }}
      />

      <Divider style={styles.divider} />

      {/* Category and Product Selection */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.productSelection')}
      </Text>

      {/* Category Dropdown */}
      <View ref={categoryInputRef} style={styles.dropdownContainer}>
        <TextInput
          label={t('tickets.selectCategory')}
          value={selectedCategory ? selectedCategory.name : ''}
          mode="outlined"
          style={styles.input}
          editable={false}
          right={
            selectedCategory ? (
              <TextInput.Icon
                icon="close"
                onPress={() => {
                  setFormData({ ...formData, category_id: null, product_id: null, description: '' });
                  setCategorySearch('');
                  setProductSearch('');
                }}
              />
            ) : (
              <TextInput.Icon
                icon="chevron-down"
                onPress={() => setCategoryDropdownVisible(!categoryDropdownVisible)}
              />
            )
          }
          onPressIn={() => setCategoryDropdownVisible(!categoryDropdownVisible)}
          theme={{ colors: { primary: colors.primary } }}
        />
        
        {categoryDropdownVisible && (
          <View style={[styles.dropdownMenu, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.dropdownSearchContainer}>
              <TextInput
                placeholder={t('common.search')}
                value={categorySearch}
                onChangeText={setCategorySearch}
                mode="flat"
                style={styles.dropdownSearch}
                right={
                  categorySearch ? (
                    <TextInput.Icon
                      icon="close"
                      onPress={() => setCategorySearch('')}
                    />
                  ) : undefined
                }
                theme={{ colors: { primary: colors.primary } }}
                autoFocus
              />
            </View>
            <ScrollView style={styles.dropdownList} nestedScrollEnabled>
              <Button
                mode="text"
                onPress={() => {
                  setFormData({ ...formData, category_id: null, product_id: null, description: '' });
                  setCategoryDropdownVisible(false);
                  setCategorySearch('');
                  setProductSearch('');
                }}
                style={styles.dropdownItem}
                textColor={colors.text}
              >
                {t('common.none')}
              </Button>
              {filteredCategories.map((category) => (
                <Button
                  key={category.id}
                  mode="text"
                  onPress={() => {
                    setFormData({ ...formData, category_id: category.id, product_id: null, description: '' });
                    setCategoryDropdownVisible(false);
                    setCategorySearch('');
                    setProductSearch('');
                  }}
                  style={styles.dropdownItem}
                  textColor={colors.text}
                >
                  {category.name}
                </Button>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Product Dropdown */}
      {formData.category_id && (
        <View ref={productInputRef} style={[styles.dropdownContainer, styles.secondDropdown]}>
          <View style={styles.productInputContainer}>
            <TextInput
              label={t('tickets.selectProduct')}
              value={selectedProduct ? selectedProduct.name : ''}
              mode="outlined"
              style={[styles.input, styles.productInput]}
              editable={false}
              disabled={loadingProducts}
              right={
                selectedProduct ? (
                  <TextInput.Icon
                    icon="close"
                    onPress={() => {
                      setFormData({ ...formData, product_id: null, description: '' });
                      setProductSearch('');
                    }}
                  />
                ) : (
                  <TextInput.Icon
                    icon="chevron-down"
                    onPress={() => setProductDropdownVisible(!productDropdownVisible)}
                  />
                )
              }
              onPressIn={() => setProductDropdownVisible(!productDropdownVisible)}
              theme={{ colors: { primary: colors.primary } }}
            />
            {selectedProduct && (
              <IconButton
                icon="help-circle"
                size={24}
                iconColor={colors.primary}
                onPress={() => setShowProductDescriptionModal(true)}
                style={styles.helpButton}
              />
            )}
          </View>
          
          {productDropdownVisible && (
            <View style={[styles.dropdownMenu, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.dropdownSearchContainer}>
                <TextInput
                  placeholder={t('common.search')}
                  value={productSearch}
                  onChangeText={setProductSearch}
                  mode="flat"
                  style={styles.dropdownSearch}
                  right={
                    productSearch ? (
                      <TextInput.Icon
                        icon="close"
                        onPress={() => setProductSearch('')}
                      />
                    ) : undefined
                  }
                  theme={{ colors: { primary: colors.primary } }}
                  autoFocus
                />
              </View>
              <ScrollView style={styles.dropdownList} nestedScrollEnabled>
                <Button
                  mode="text"
                  onPress={() => {
                    setFormData({ ...formData, product_id: null, description: '' });
                    setProductDropdownVisible(false);
                    setProductSearch('');
                  }}
                  style={styles.dropdownItem}
                  textColor={colors.text}
                >
                  {t('common.none')}
                </Button>
                {filteredProducts.map((product) => (
                  <Button
                    key={product.id}
                    mode="text"
                    onPress={() => {
                      setFormData({ ...formData, product_id: product.id });
                      setProductDropdownVisible(false);
                      setProductSearch('');
                    }}
                    style={styles.dropdownItem}
                    textColor={colors.text}
                  >
                    {product.name}
                  </Button>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      )}

      <Divider style={styles.divider} />

      {/* Ticket Details */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.ticketDetails')}
      </Text>

      <TextInput
        label={t('tickets.ticketTitle') + ' *'}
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
        {t('tickets.description') + ' *'}
      </Text>
      <RichTextEditor
        value={formData.description}
        onChange={(html) => {
          setFormData({ ...formData, description: html });
          setErrors({ ...errors, description: undefined });
        }}
        placeholder={t('tickets.productTemplatePlaceholder', 'Selecione um produto para preencher o template...')}
        onFileUpload={handleFileUpload}
        disabled={!formData.product_id}
      />
      {errors.description && (
        <Text style={[styles.errorText, { color: colors.error }]}>{errors.description}</Text>
      )}
      {!formData.product_id && (
        <Text variant="bodySmall" style={{ color: colors.textSecondary, marginTop: 8, fontStyle: 'italic' }}>
          {t('tickets.selectProductFirst', 'Selecione um produto para preencher a descrição')}
        </Text>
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
                {selectedProduct?.name || t('tickets.productDescription')}
              </Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowProductDescriptionModal(false)}
                color={colors.text}
              />
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedProduct?.description ? (
                <HtmlRenderer html={selectedProduct.description} />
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
  content: {
    paddingBottom: 32,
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
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    marginTop: 8,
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
  dropdownContainer: {
    position: 'relative',
    marginBottom: 8,
    zIndex: 1,
  },
  secondDropdown: {
    zIndex: 2,
  },
  dropdownMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    maxHeight: 300,
    borderWidth: 1,
    borderRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  dropdownSearchContainer: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dropdownSearch: {
    backgroundColor: 'transparent',
  },
  dropdownList: {
    maxHeight: 250,
  },
  dropdownItem: {
    justifyContent: 'flex-start',
  },
  productInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productInput: {
    flex: 1,
  },
  helpButton: {
    margin: 0,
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
  modalContainer: {
    width: '90%',
    maxWidth: 600,
    maxHeight: '80%',
    borderRadius: 8,
    elevation: 5,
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
    maxHeight: 400,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopWidth: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalButton: {
    minWidth: 100,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerContent: {
    flex: 1,
  },
  settingsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingsButton: {
    minWidth: 80,
  },
  themeButton: {
    margin: 0,
  },
});
