import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Switch, Chip, useTheme as usePaperTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function CreateQueueScreen({ navigation, route }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const paperTheme = usePaperTheme();
  const queueId = route?.params?.queueId;
  const isEditing = !!queueId;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priority: '0',
    is_active: true,
    agents: [] as number[],
  });
  const [availableAgents, setAvailableAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    loadAgents();
    if (isEditing) {
      loadQueue();
    }
  }, [isEditing]);

  const loadAgents = async () => {
    try {
      setLoadingAgents(true);
      const response = await api.get('/corporations/users/');
      const users = response.data.results || response.data;
      setAvailableAgents(users.filter((u: any) => u.is_active));
    } catch (error) {
      console.error('Error loading agents:', error);
    } finally {
      setLoadingAgents(false);
    }
  };

  const loadQueue = async () => {
    try {
      const response = await api.get(`/tickets/queues/${queueId}/`);
      const data = response.data;
      setFormData({
        name: data.name || '',
        description: data.description || '',
        priority: data.priority?.toString() || '0',
        is_active: data.is_active ?? true,
        agents: data.agents?.map((a: any) => (typeof a === 'object' ? a.id : a)) || [],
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
        priority: parseInt(formData.priority) || 0,
      };

      if (isEditing) {
        await api.patch(`/tickets/queues/${queueId}/`, payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.queueUpdated'),
        });
      } else {
        await api.post('/tickets/queues/', payload);
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('admin.queueCreated'),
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

  const toggleAgent = (agentId: number) => {
    setFormData({
      ...formData,
      agents: formData.agents.includes(agentId)
        ? formData.agents.filter((id) => id !== agentId)
        : [...formData.agents, agentId],
    });
  };

  const handleDelete = () => {
    if (!isEditing) return;
    setShowDeleteDialog(true);
  };

  const executeDelete = async () => {
    try {
      await api.delete(`/tickets/queues/${queueId}/`);
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('admin.queueDeleted'),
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

        <TextInput
          label={t('admin.priority')}
          value={formData.priority}
          onChangeText={(text) => {
            setFormData({ ...formData, priority: text });
            setErrors({ ...errors, priority: undefined });
          }}
          mode="outlined"
          keyboardType="numeric"
          style={styles.input}
          error={!!errors.priority}
          theme={{ colors: { primary: colors.primary, onSurfaceVariant: colors.onSurfaceVariant } }}
        />
        {errors.priority && <Text style={styles.errorText}>{errors.priority}</Text>}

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

        <View style={styles.agentsContainer}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('admin.agents')}
          </Text>
          <View style={styles.chipsContainer}>
            {availableAgents.map((agent) => (
              <Chip
                key={agent.id}
                selected={formData.agents.includes(agent.id)}
                onPress={() => toggleAgent(agent.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: formData.agents.includes(agent.id)
                      ? colors.primary
                      : colors.surfaceVariant,
                  },
                ]}
                textStyle={{
                  color: formData.agents.includes(agent.id) ? colors.onPrimary : colors.text,
                }}
              >
                {agent.first_name} {agent.last_name}
              </Chip>
            ))}
          </View>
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
          ? t('admin.confirmUpdateQueue', 'Deseja salvar as alterações desta fila?')
          : t('admin.confirmCreateQueue', 'Deseja criar esta fila?')}
        onConfirm={async () => {
          setShowConfirmDialog(false);
          await executeSubmit();
        }}
        onCancel={() => setShowConfirmDialog(false)}
      />
      
      <ConfirmDialog
        visible={showDeleteDialog}
        title={t('common.delete')}
        message={t('admin.confirmDeleteQueue')}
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
  agentsContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginBottom: 8,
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
});

