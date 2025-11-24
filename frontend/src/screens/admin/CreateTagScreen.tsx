import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { TextInput, Button, Text, useTheme as usePaperTheme, Switch, SegmentedButtons } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function CreateTagScreen({ navigation, route }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const paperTheme = usePaperTheme();
  const tagId = route?.params?.tagId;
  const isEditing = !!tagId;

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    color: '#000000',
    tag_type: 'custom',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  React.useEffect(() => {
    if (isEditing) {
      loadTag();
    }
  }, [isEditing]);

  const loadTag = async () => {
    try {
      const response = await api.get(`/tickets/tags/${tagId}/`);
      setFormData({
        name: response.data.name || '',
        slug: response.data.slug || '',
        description: response.data.description || '',
        color: response.data.color || '#000000',
        tag_type: response.data.tag_type || 'custom',
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.detail || t('common.errorLoadingData'),
      });
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: formData.slug || generateSlug(name),
    });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setErrors({ name: t('auth.fieldRequired') });
      return;
    }

    if (!formData.slug.trim()) {
      setErrors({ slug: t('auth.fieldRequired') });
      return;
    }

    // Confirmação antes de salvar
    const confirmed = await new Promise<boolean>((resolve) => {
      const message = isEditing 
        ? t('admin.confirmUpdateTag', 'Deseja salvar as alterações desta tag?')
        : t('admin.confirmCreateTag', 'Deseja criar esta tag?');
      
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
      if (isEditing) {
        await api.patch(`/tickets/tags/${tagId}/`, formData);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.tagUpdated'),
        });
      } else {
        await api.post('/tickets/tags/', formData);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.tagCreated'),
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
      t('admin.confirmDeleteTag'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/tickets/tags/${tagId}/`);
              Toast.show({
                type: 'success',
                text1: t('common.success'),
                text2: t('admin.tagDeleted'),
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

  const tagTypeOptions = [
    { value: 'type', label: t('admin.tagTypeType') },
    { value: 'category', label: t('admin.tagTypeCategory') },
    { value: 'priority', label: t('admin.tagTypePriority') },
    { value: 'custom', label: t('admin.tagTypeCustom') },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <TextInput
        label={t('common.name')}
        value={formData.name}
        onChangeText={handleNameChange}
        error={!!errors.name}
        style={styles.input}
        mode="outlined"
      />
      {errors.name && <Text style={[styles.error, { color: colors.error }]}>{errors.name}</Text>}

      <TextInput
        label={t('admin.slug')}
        value={formData.slug}
        onChangeText={(slug) => setFormData({ ...formData, slug })}
        error={!!errors.slug}
        style={styles.input}
        mode="outlined"
        helperText={t('admin.slugHelper')}
      />
      {errors.slug && <Text style={[styles.error, { color: colors.error }]}>{errors.slug}</Text>}

      <TextInput
        label={t('common.description')}
        value={formData.description}
        onChangeText={(description) => setFormData({ ...formData, description })}
        error={!!errors.description}
        style={styles.input}
        mode="outlined"
        multiline
        numberOfLines={3}
      />
      {errors.description && <Text style={[styles.error, { color: colors.error }]}>{errors.description}</Text>}

      <View style={styles.section}>
        <Text variant="labelLarge" style={[styles.label, { color: colors.text }]}>
          {t('admin.tagType')}
        </Text>
        <SegmentedButtons
          value={formData.tag_type}
          onValueChange={(tag_type) => setFormData({ ...formData, tag_type })}
          buttons={tagTypeOptions}
          style={styles.segmentedButtons}
        />
      </View>

      <View style={styles.section}>
        <Text variant="labelLarge" style={[styles.label, { color: colors.text }]}>
          {t('admin.color')}
        </Text>
        <View style={styles.colorContainer}>
          <View
            style={[
              styles.colorPreview,
              { backgroundColor: formData.color },
            ]}
          />
          <TextInput
            value={formData.color}
            onChangeText={(color) => setFormData({ ...formData, color })}
            error={!!errors.color}
            style={[styles.colorInput, styles.input]}
            mode="outlined"
            placeholder="#000000"
          />
        </View>
        {errors.color && <Text style={[styles.error, { color: colors.error }]}>{errors.color}</Text>}
      </View>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.button}
        >
          {isEditing ? t('common.save') : t('common.create')}
        </Button>

        {isEditing && (
          <Button
            mode="outlined"
            onPress={handleDelete}
            style={[styles.button, styles.deleteButton]}
            textColor={colors.error}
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
    marginBottom: 8,
  },
  error: {
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  segmentedButtons: {
    marginTop: 8,
  },
  colorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  colorInput: {
    flex: 1,
  },
  buttonContainer: {
    marginTop: 24,
    gap: 12,
  },
  button: {
    marginBottom: 8,
  },
  deleteButton: {
    borderColor: '#d32f2f',
  },
});

