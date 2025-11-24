import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB, Chip, IconButton, Searchbar, Menu } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

export default function TagsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadTags = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/tickets/tags/');
      setTags(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading tags:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  // Recarregar quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadTags();
    }, [loadTags])
  );


  const filteredTags = tags.filter((tag: any) =>
    tag.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tag.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderTag = ({ item }: any) => (
    <Card style={[styles.card, { backgroundColor: colors.surface }]}>
      <Card.Content>
        <View style={styles.tagHeader}>
          <View style={styles.tagInfo}>
            <Text variant="titleMedium" style={{ color: colors.text }}>
              {item.name}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              {item.slug}
            </Text>
            {item.description && (
              <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                {item.description}
              </Text>
            )}
          </View>
          <Chip
            style={[
              styles.colorChip,
              { backgroundColor: item.color || colors.primary },
            ]}
          >
            <Text style={{ color: '#FFFFFF' }}>{item.tag_type}</Text>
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
        data={filteredTags}
        renderItem={renderTag}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadTags} />
        }
        contentContainerStyle={styles.list}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateTag')}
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
  tagHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagInfo: {
    flex: 1,
  },
  colorChip: {
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
