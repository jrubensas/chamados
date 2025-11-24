import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Switch } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function CreateProductCategoryScreen({ navigation, route }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const categoryId = route?.params?.categoryId;
  const isEditing = !!categoryId;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_active: true,
    order: '0',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  React.useEffect(() => {
    if (isEditing) {
      loadCategory();
    }
  }, [isEditing]);

  const loadCategory = async () => {
    try {
      const response = await api.get(`/tickets/product-categories/${categoryId}/`);
      setFormData({
        name: response.data.name || '',
        description: response.data.description || '',
        is_active: response.data.is_active ?? true,
        order: response.data.order?.toString() || '0',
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
        order: parseInt(formData.order) || 0,
      };

      if (isEditing) {
        await api.patch(`/tickets/product-categories/${categoryId}/`, payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.categoryUpdated'),
        });
      } else {
        await api.post('/tickets/product-categories/', payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.categoryCreated'),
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
    setShowDeleteDialog(true);
  };

  const executeDelete = async () => {
    try {
      await api.delete(`/tickets/product-categories/${categoryId}/`);
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('admin.categoryDeleted'),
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
          theme={{ colors: { primary: colors.primary } }}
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
          theme={{ colors: { primary: colors.primary } }}
        />
        {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

        <TextInput
          label={t('admin.order')}
          value={formData.order}
          onChangeText={(text) => {
            setFormData({ ...formData, order: text });
            setErrors({ ...errors, order: undefined });
          }}
          mode="outlined"
          keyboardType="numeric"
          style={styles.input}
          error={!!errors.order}
          theme={{ colors: { primary: colors.primary } }}
        />
        {errors.order && <Text style={styles.errorText}>{errors.order}</Text>}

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
          ? t('admin.confirmUpdateCategory', 'Deseja salvar as alterações desta categoria?')
          : t('admin.confirmCreateCategory', 'Deseja criar esta categoria?')}
        onConfirm={async () => {
          setShowConfirmDialog(false);
          await executeSubmit();
        }}
        onCancel={() => setShowConfirmDialog(false)}
      />
      
      <ConfirmDialog
        visible={showDeleteDialog}
        title={t('common.delete')}
        message={t('admin.confirmDeleteCategory')}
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

