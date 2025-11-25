import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Platform, Modal } from 'react-native';
import { 
  TextInput, Button, Text, Chip, Menu, Divider, IconButton,
  useTheme as usePaperTheme 
} from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import RichTextEditor from '../../components/RichTextEditor';
import ConfirmDialog from '../../components/ConfirmDialog';
import HtmlRenderer from '../../components/HtmlRenderer';

export default function CreateTicketScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const paperTheme = usePaperTheme();
  const navigation = useNavigation();
  
  // Form data
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    category_id: null as number | null,
    product_id: null as number | null,
    title: '',
    description: '',
    priority: 'medium',
    queue_id: null as number | null,
    tag_ids: [] as number[],
  });
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingQueues, setLoadingQueues] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showProductDescriptionModal, setShowProductDescriptionModal] = useState(false);
  
  // Data
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [queues, setQueues] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  
  // Menu visibility
  const [queueMenuVisible, setQueueMenuVisible] = useState(false);
  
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
    loadInitialData();
  }, []);

  useEffect(() => {
    if (formData.category_id) {
      loadProducts(formData.category_id);
    } else {
      setProducts([]);
      setFormData(prev => ({ ...prev, product_id: null, description: '' }));
      setProductSearch('');
    }
  }, [formData.category_id]);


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

  const loadInitialData = async () => {
    try {
      await Promise.all([
        loadCategories(),
        loadQueues(),
        loadTags(),
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await api.get('/tickets/product-categories/');
      const categoriesData = response.data.results || response.data;
      setCategories(categoriesData.filter((c: any) => c.is_active));
    } catch (error) {
      console.error('Error loading categories:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('common.errorLoadingData'),
      });
    } finally {
      setLoadingCategories(false);
    }
  };

  const loadProducts = async (categoryId: number) => {
    try {
      setLoadingProducts(true);
      const response = await api.get(`/tickets/products/?category=${categoryId}`);
      const productsData = response.data.results || response.data;
      setProducts(productsData.filter((p: any) => p.is_active));
    } catch (error) {
      console.error('Error loading products:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('common.errorLoadingData'),
      });
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadQueues = async () => {
    try {
      setLoadingQueues(true);
      const response = await api.get('/tickets/queues/');
      const queuesData = response.data.results || response.data;
      setQueues(queuesData.filter((q: any) => q.is_active));
    } catch (error) {
      console.error('Error loading queues:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('common.errorLoadingData'),
      });
    } finally {
      setLoadingQueues(false);
    }
  };

  const loadTags = async () => {
    try {
      setLoadingTags(true);
      const response = await api.get('/tickets/tags/');
      const allTags = response.data.results || response.data;
      setTags(allTags);
    } catch (error) {
      console.error('Error loading tags:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('common.errorLoadingData'),
      });
    } finally {
      setLoadingTags(false);
    }
  };

  const toggleTag = (tagId: number) => {
    setFormData(prev => {
      const tagIds = prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter(id => id !== tagId)
        : [...prev.tag_ids, tagId];
      return { ...prev, tag_ids: tagIds };
    });
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // The interceptor will handle removing Content-Type for FormData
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

  const priorities = [
    { value: 'low', label: t('tickets.low') },
    { value: 'medium', label: t('tickets.medium') },
    { value: 'high', label: t('tickets.high') },
    { value: 'urgent', label: t('tickets.urgent') },
  ];

  const handleSubmit = async () => {
    // Validation
    if (!formData.customer_name || !formData.customer_email) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('auth.fillAllFields'),
      });
      return;
    }

    if (!formData.title || formData.title.trim() === '') {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('tickets.titleRequired', 'O título é obrigatório'),
      });
      return;
    }

    if (!formData.description) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('auth.fieldRequired'),
      });
      return;
    }

    // Mostrar diálogo de confirmação
    setShowConfirmDialog(true);
  };

  const executeSubmit = async () => {
    setLoading(true);
    
    const payload: any = {
      title: formData.title || formData.customer_name,
      description: formData.description,
      priority: formData.priority,
      customer_name: formData.customer_name,
      customer_email: formData.customer_email,
      customer_phone: formData.customer_phone || '',
      source: 'agent',
      queue: formData.queue_id || null,
      tags: formData.tag_ids || [],
    };

    if (formData.product_id) {
      payload.product = formData.product_id;
    }

    // Iniciar requisição sem await - navegação otimista
    const createPromise = api.post('/tickets/', payload);
    
    // Navegar imediatamente (não esperar resposta)
    navigation.goBack();
    
    // Processar resposta em background
    createPromise
      .then(() => {
        // Sucesso - mostrar toast
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('tickets.ticketCreated'),
        });
      })
      .catch((error: any) => {
        // Erro - mostrar notificação
        Toast.show({
          type: 'error',
          text1: t('common.error'),
          text2: error.response?.data?.error || error.response?.data?.detail || t('common.errorSavingData'),
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const selectedCategory = categories.find(c => c.id === formData.category_id);
  const selectedProduct = products.find(p => p.id === formData.product_id);
  const selectedQueue = queues.find(q => q.id === formData.queue_id);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text variant="headlineSmall" style={[styles.title, { color: colors.text }]}>
        {t('tickets.create')}
      </Text>

      <Divider style={styles.divider} />

      {/* Customer Information Section */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.customerInfo')}
      </Text>
      
      <TextInput
        label={t('tickets.customerName') + ' *'}
        value={formData.customer_name}
        onChangeText={(text) => setFormData({ ...formData, customer_name: text })}
        mode="outlined"
        style={styles.input}
        theme={{ colors: { primary: colors.primary } }}
      />
      
      <TextInput
        label={t('tickets.customerEmail') + ' *'}
        value={formData.customer_email}
        onChangeText={(text) => setFormData({ ...formData, customer_email: text })}
        mode="outlined"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
        theme={{ colors: { primary: colors.primary } }}
      />
      
      <TextInput
        label={t('tickets.customerPhone')}
        value={formData.customer_phone}
        onChangeText={(text) => setFormData({ ...formData, customer_phone: text })}
        mode="outlined"
        keyboardType="phone-pad"
        style={styles.input}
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
        onChangeText={(text) => setFormData({ ...formData, title: text })}
        mode="outlined"
        style={styles.input}
        theme={{ colors: { primary: colors.primary } }}
      />
      
          <Text variant="bodyMedium" style={[styles.label, { color: colors.text }]}>
            {t('tickets.description') + ' *'}
          </Text>
          <RichTextEditor
            value={formData.description}
            onChange={(html) => setFormData({ ...formData, description: html })}
            placeholder={t('tickets.descriptionPlaceholder')}
            onFileUpload={handleFileUpload}
            disabled={!formData.product_id}
          />
          {!formData.product_id && (
            <Text variant="bodySmall" style={{ color: colors.textSecondary, marginTop: 8, fontStyle: 'italic' }}>
              {t('tickets.selectProductFirst')}
            </Text>
          )}

      <Text variant="bodyMedium" style={[styles.label, { color: colors.text }]}>
        {t('tickets.priority')}
      </Text>
      <View style={styles.chipContainer}>
        {priorities.map((priority) => (
          <Chip
            key={priority.value}
            selected={formData.priority === priority.value}
            onPress={() => setFormData({ ...formData, priority: priority.value })}
            style={[
              styles.chip,
              formData.priority === priority.value && { backgroundColor: colors.primary }
            ]}
            textStyle={{
              color: formData.priority === priority.value ? colors.onPrimary : colors.text
            }}
          >
            {priority.label}
          </Chip>
        ))}
      </View>

      <Divider style={styles.divider} />

      {/* Queue Selection */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.queue')}
      </Text>

      <Menu
        visible={queueMenuVisible}
        onDismiss={() => setQueueMenuVisible(false)}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setQueueMenuVisible(true)}
            style={styles.dropdown}
            contentStyle={styles.dropdownContent}
            disabled={loadingQueues}
          >
            {selectedQueue ? selectedQueue.name : t('tickets.selectQueue')}
          </Button>
        }
      >
        <Menu.Item
          onPress={() => {
            setFormData({ ...formData, queue_id: null });
            setQueueMenuVisible(false);
          }}
          title={t('common.none')}
        />
        {queues.map((queue) => (
          <Menu.Item
            key={queue.id}
            onPress={() => {
              setFormData({ ...formData, queue_id: queue.id });
              setQueueMenuVisible(false);
            }}
            title={queue.name}
          />
        ))}
      </Menu>

      <Divider style={styles.divider} />

      {/* Tags Selection */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
        {t('tickets.tags')}
      </Text>
      <View style={styles.chipContainer}>
        {tags.map((tag) => (
          <Chip
            key={tag.id}
            selected={formData.tag_ids.includes(tag.id)}
            onPress={() => toggleTag(tag.id)}
            style={[
              styles.chip,
              formData.tag_ids.includes(tag.id) && { backgroundColor: tag.color || colors.primary }
            ]}
            textStyle={{
              color: formData.tag_ids.includes(tag.id) ? '#FFFFFF' : colors.text
            }}
          >
            {tag.name}
          </Chip>
        ))}
      </View>

      <Button
        mode="contained"
        onPress={handleSubmit}
        loading={loading}
        disabled={loading}
        style={[styles.button, { backgroundColor: colors.primary }]}
        labelStyle={{ color: colors.onPrimary }}
      >
        {t('common.create')}
      </Button>
      
      <ConfirmDialog
        visible={showConfirmDialog}
        title={t('common.confirm', 'Confirmar')}
        message={t('tickets.confirmCreateTicket', 'Deseja criar este ticket?')}
        onConfirm={async () => {
          setShowConfirmDialog(false);
          await executeSubmit();
        }}
        onCancel={() => setShowConfirmDialog(false)}
      />

      {/* Product Description Modal */}
      <Modal
        visible={showProductDescriptionModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowProductDescriptionModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text variant="titleLarge" style={{ color: colors.text, flex: 1 }}>
                {selectedProduct?.name || t('tickets.productDescription', 'Descrição do Produto')}
              </Text>
              <IconButton
                icon="close"
                size={24}
                iconColor={colors.text}
                onPress={() => setShowProductDescriptionModal(false)}
              />
            </View>
            <ScrollView 
              style={styles.modalBody}
              contentContainerStyle={styles.modalBodyContent}
            >
              {selectedProduct?.description ? (
                <HtmlRenderer html={selectedProduct.description} />
              ) : (
                <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
                  {t('tickets.noProductDescription', 'Nenhuma descrição disponível para este produto.')}
                </Text>
              )}
            </ScrollView>
            <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
              <Button
                mode="contained"
                onPress={() => setShowProductDescriptionModal(false)}
                style={{ backgroundColor: colors.primary }}
                labelStyle={{ color: paperTheme.colors.onPrimary }}
              >
                {t('common.close', 'Fechar')}
              </Button>
            </View>
          </View>
        </View>
      </Modal>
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
  title: {
    marginBottom: 10,
  },
  divider: {
    marginVertical: 20,
  },
  sectionTitle: {
    marginBottom: 15,
    marginTop: 10,
  },
  input: {
    marginBottom: 15,
  },
  label: {
    marginTop: 10,
    marginBottom: 10,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  chip: {
    marginRight: 10,
    marginBottom: 10,
  },
  dropdown: {
    marginBottom: 15,
  },
  secondDropdown: {
    marginTop: 10,
  },
  dropdownContent: {
    justifyContent: 'flex-start',
  },
  dropdownContainer: {
    position: 'relative',
    marginBottom: 15,
    zIndex: 10,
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
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    zIndex: 1000,
  },
  dropdownSearchContainer: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dropdownSearch: {
    backgroundColor: 'transparent',
  },
  dropdownList: {
    maxHeight: 250,
  },
  dropdownItem: {
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  button: {
    marginTop: 20,
    marginBottom: 20,
    paddingVertical: 5,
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 600,
    maxHeight: '80%',
    borderRadius: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  modalBodyContent: {
    paddingBottom: 16,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
});
