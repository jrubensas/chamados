import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB, Chip, Searchbar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

export default function QueuesScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadQueues = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/tickets/queues/');
      setQueues(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading queues:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueues();
  }, [loadQueues]);

  // Recarregar quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadQueues();
    }, [loadQueues])
  );


  const filteredQueues = queues.filter((q: any) =>
    q.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderQueue = ({ item }: any) => (
    <Card
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('CreateQueue', { queueId: item.id })}
    >
      <Card.Content>
        <View style={styles.queueHeader}>
          <View style={styles.queueInfo}>
            <Text variant="titleMedium" style={{ color: colors.text }}>
              {item.name}
            </Text>
            {item.description && (
              <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                {item.description}
              </Text>
            )}
          </View>
          <Chip
            icon={item.is_active ? 'check-circle' : 'close-circle'}
            style={[
              styles.chip,
              {
                backgroundColor: item.is_active ? colors.success : colors.error,
              },
            ]}
          >
            {item.is_active ? t('admin.active') : t('admin.inactive')}
          </Chip>
        </View>
        <View style={styles.meta}>
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {t('admin.priority')}: {item.priority}
          </Text>
          {item.agents_count > 0 && (
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              {item.agents_count} {t('admin.agents')}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Searchbar
        placeholder={t('common.search')}
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />
      <FlatList
        data={filteredQueues}
        renderItem={renderQueue}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadQueues} />
        }
        contentContainerStyle={styles.list}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateQueue', { queueId: null })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchbar: {
    margin: 16,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  queueInfo: {
    flex: 1,
  },
  chip: {
    marginLeft: 8,
  },
  meta: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 16,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
