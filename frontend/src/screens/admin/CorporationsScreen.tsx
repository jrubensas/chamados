import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, Button, FAB, Chip, IconButton, Searchbar, Menu } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

export default function CorporationsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [corporations, setCorporations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCorporations();
  }, []);

  const loadCorporations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/corporations/');
      setCorporations(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading corporations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCorporations = corporations.filter((c: any) =>
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code?.toString().includes(searchQuery) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderCorporation = ({ item }: any) => (
    <Card
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('CorporationDetail', { corporationId: item.id })}
    >
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.info}>
            <Text variant="titleLarge" style={{ color: colors.text }}>
              {item.name}
            </Text>
            <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
              {t('admin.code')}: {item.code}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              {item.email}
            </Text>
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
            {t('admin.language')}: {item.language?.toUpperCase()}
          </Text>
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
        data={filteredCorporations}
        renderItem={renderCorporation}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadCorporations} />
        }
        contentContainerStyle={styles.list}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
  },
  chip: {
    marginLeft: 8,
  },
  meta: {
    marginTop: 8,
  },
});

