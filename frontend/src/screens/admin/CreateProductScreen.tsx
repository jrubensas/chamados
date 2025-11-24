import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, useTheme as usePaperTheme, Menu, Switch } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import ConfirmDialog from '../../components/ConfirmDialog';
import RichTextEditor from '../../components/RichTextEditor';

export default function CreateProductScreen({ navigation, route }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const paperTheme = usePaperTheme();
  const productId = route?.params?.productId;
  const isEditing = !!productId;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    template: '',
    category: null as number | null,
    is_active: true,
  });
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    loadCategories();
    if (isEditing) {
      loadProduct();
    }
  }, [isEditing]);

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

  const loadProduct = async () => {
    try {
      const response = await api.get(`/tickets/products/${productId}/`);
      setFormData({
        name: response.data.name || '',
        description: response.data.description || '',
        template: response.data.template || '',
        category: response.data.category || null,
        is_active: response.data.is_active ?? true,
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
    if (!formData.name.trim()) {
      setErrors({ name: t('auth.fieldRequired') });
      return;
    }

    // Mostrar diálogo de confirmação
    setShowConfirmDialog(true);
  };

  const executeSubmit = async () => {
    setLoading(true);
    setErrors({});

    try {
      const payload = {
        ...formData,
        category: formData.category || null,
      };
      
      if (isEditing) {
        await api.patch(`/tickets/products/${productId}/`, payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.productUpdated'),
        });
      } else {
        await api.post('/tickets/products/', payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.productCreated'),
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

  const handleFileUpload = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/tickets/upload-file/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data.url;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || t('common.errorUploadingFile');
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: errorMessage,
      });
      throw error;
    }
  };

  const handleDelete = () => {
    if (!isEditing) return;
    setShowDeleteDialog(true);
  };

  const executeDelete = async () => {
    try {
      await api.delete(`/tickets/products/${productId}/`);
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('admin.productDeleted'),
      });
      navigation.goBack();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.detail || t('common.errorDeletingData'),
      });
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <TextInput
          label={t('common.name')}
          value={formData.name}
          onChangeText={(text) => {
            setFormData({ ...formData, name: text });
            setErrors({ ...errors, name: undefined });
          }}
          mode="outlined"
          style={styles.input}
          error={!!errors.name}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

        <Text variant="bodyMedium" style={[styles.label, { color: colors.text }]}>
          {t('common.description')}
        </Text>
        <RichTextEditor
          value={formData.description}
          onChange={(html) => {
            setFormData({ ...formData, description: html });
            setErrors({ ...errors, description: undefined });
          }}
          placeholder={t('admin.productDescriptionPlaceholder', 'Digite a descrição do produto...')}
          onFileUpload={handleFileUpload}
        />
        {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

        <Text variant="bodyMedium" style={[styles.label, { color: colors.text }]}>
          {t('admin.productCategory')}
        </Text>
        <Menu
          visible={categoryMenuVisible}
          onDismiss={() => setCategoryMenuVisible(false)}
          anchor={
            <Button
              mode="outlined"
              onPress={() => setCategoryMenuVisible(true)}
              style={styles.dropdown}
              contentStyle={styles.dropdownContent}
              disabled={loadingCategories}
            >
              {formData.category 
                ? categories.find(c => c.id === formData.category)?.name || t('common.none')
                : t('admin.selectCategory')}
            </Button>
          }
        >
          <Menu.Item
            onPress={() => {
              setFormData({ ...formData, category: null });
              setCategoryMenuVisible(false);
            }}
            title={t('common.none')}
          />
          {categories.map((category) => (
            <Menu.Item
              key={category.id}
              onPress={() => {
                setFormData({ ...formData, category: category.id });
                setCategoryMenuVisible(false);
              }}
              title={category.name}
            />
          ))}
        </Menu>

        <View style={styles.switchContainer}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>
            {t('common.active')}
          </Text>
          <Switch
            value={formData.is_active}
            onValueChange={(value) => setFormData({ ...formData, is_active: value })}
            color={colors.primary}
          />
        </View>

        <Text variant="bodyMedium" style={[styles.label, { color: colors.text }]}>
          {t('common.template')}
        </Text>
        <RichTextEditor
          value={formData.template}
          onChange={(html) => {
            setFormData({ ...formData, template: html });
            setErrors({ ...errors, template: undefined });
          }}
          placeholder={t('admin.productTemplatePlaceholder', 'Digite o template do produto...')}
          onFileUpload={handleFileUpload}
        />
        {errors.template && <Text style={styles.errorText}>{errors.template}</Text>}

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          style={[styles.button, { backgroundColor: colors.primary }]}
          labelStyle={{ color: colors.onPrimary }}
        >
          {isEditing ? t('common.save') : t('common.create')}
        </Button>

        {isEditing && (
          <Button
            mode="outlined"
            onPress={handleDelete}
            style={[styles.button, { borderColor: colors.error }]}
            labelStyle={{ color: colors.error }}
          >
            {t('common.delete')}
          </Button>
        )}
      </View>
      
      <ConfirmDialog
        visible={showConfirmDialog}
        title={t('common.confirm', 'Confirmar')}
        message={isEditing 
          ? t('admin.confirmUpdateProduct', 'Deseja salvar as alterações deste produto?')
          : t('admin.confirmCreateProduct', 'Deseja criar este produto?')}
        onConfirm={async () => {
          setShowConfirmDialog(false);
          await executeSubmit();
        }}
        onCancel={() => setShowConfirmDialog(false)}
      />
      
      <ConfirmDialog
        visible={showDeleteDialog}
        title={t('common.delete')}
        message={t('admin.confirmDeleteProduct')}
        onConfirm={async () => {
          setShowDeleteDialog(false);
          await executeDelete();
        }}
        onCancel={() => setShowDeleteDialog(false)}
        destructive={true}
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
  label: {
    marginTop: 10,
    marginBottom: 10,
  },
  dropdown: {
    marginBottom: 16,
  },
  dropdownContent: {
    justifyContent: 'flex-start',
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
});

