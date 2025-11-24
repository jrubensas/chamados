import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { TextInput, Button, Text, useTheme as usePaperTheme, Menu, Switch } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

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

    // Confirmação antes de salvar
    const confirmed = await new Promise<boolean>((resolve) => {
      const message = isEditing 
        ? t('admin.confirmUpdateProduct', 'Deseja salvar as alterações deste produto?')
        : t('admin.confirmCreateProduct', 'Deseja criar este produto?');
      
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const result = window.confirm(`${t('common.confirm', 'Confirmar')}\n\n${message}`);
        resolve(result);
      } else {
        Alert.alert(
          t('common.confirm', 'Confirmar'),
          message,
          [
            {
              text: t('common.cancel', 'Cancelar'),
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: t('common.confirm', 'Confirmar'),
              onPress: () => resolve(true),
            },
          ]
        );
      }
    });

    if (confirmed) {
      await executeSubmit();
    }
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

  const handleDelete = () => {
    if (!isEditing) return;

    Alert.alert(
      t('common.delete'),
      t('admin.confirmDeleteProduct'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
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
          },
        },
      ]
    );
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

        <TextInput
          label={t('common.description')}
          value={formData.description}
          onChangeText={(text) => {
            setFormData({ ...formData, description: text });
            setErrors({ ...errors, description: undefined });
          }}
          mode="outlined"
          multiline
          numberOfLines={4}
          style={styles.input}
          error={!!errors.description}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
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

        <TextInput
          label={t('common.template')}
          value={formData.template}
          onChangeText={(text) => {
            setFormData({ ...formData, template: text });
            setErrors({ ...errors, template: undefined });
          }}
          mode="outlined"
          multiline
          numberOfLines={8}
          style={styles.input}
          error={!!errors.template}
          placeholder={t('admin.productTemplatePlaceholder')}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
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

