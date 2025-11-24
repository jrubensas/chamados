import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB, Chip, Searchbar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

export default function ProductCategoriesScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/tickets/product-categories/');
      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Recarregar quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [loadCategories])
  );

  const filteredCategories = categories.filter((c: any) =>
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderCategory = ({ item }: any) => (
    <Card
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('CreateProductCategory', { categoryId: item.id })}
    >
      <Card.Content>
        <View style={styles.categoryHeader}>
          <View style={styles.categoryInfo}>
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
        data={filteredCategories}
        renderItem={renderCategory}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadCategories} />
        }
        contentContainerStyle={styles.list}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateProductCategory')}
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
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  categoryInfo: {
    flex: 1,
  },
  chip: {
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});

