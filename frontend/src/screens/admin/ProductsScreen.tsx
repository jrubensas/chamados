import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB, Chip, Searchbar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

export default function ProductsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/tickets/products/');
      setProducts(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Recarregar quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts])
  );


  const filteredProducts = products.filter((p: any) =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.public_link?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderProduct = ({ item }: any) => (
    <Card
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('CreateProduct', { productId: item.id })}
    >
      <Card.Content>
        <View style={styles.productHeader}>
          <View style={styles.productInfo}>
            <Text variant="titleMedium" style={{ color: colors.text }}>
              {item.name}
            </Text>
            {item.description && (
              <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                {item.description}
              </Text>
            )}
            {item.category_name && (
              <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                {t('admin.productCategory')}: {item.category_name}
              </Text>
            )}
            <Text variant="bodySmall" style={{ color: colors.primary }}>
              {t('admin.publicLink')}: /{item.public_link}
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
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadProducts} />
        }
        contentContainerStyle={styles.list}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateProduct', { productId: null })}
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
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productInfo: {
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
