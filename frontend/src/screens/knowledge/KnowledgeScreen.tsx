import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, Card, Searchbar, Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';

export default function KnowledgeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const response = await api.get('/knowledge/articles/', {
        params: { is_published: true, is_approved: true },
      });
      setArticles(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter((article: any) =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderArticle = ({ item }: any) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('KnowledgeDetail' as never, { articleId: item.id } as never)}
    >
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.title}>
            {item.title}
          </Text>
          {item.summary && (
            <Text variant="bodyMedium" numberOfLines={2} style={styles.summary}>
              {item.summary}
            </Text>
          )}
          <View style={styles.footer}>
            {item.category_name && (
              <Chip style={styles.chip}>{item.category_name}</Chip>
            )}
            <Text variant="bodySmall" style={styles.stats}>
              👁 {item.views_count} | 👍 {item.helpful_count}
            </Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder={t('knowledge.search')}
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />
      <FlatList
        data={filteredArticles}
        renderItem={renderArticle}
        keyExtractor={(item: any) => item.id.toString()}
        refreshing={loading}
        onRefresh={loadArticles}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge">{t('common.loading')}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchbar: {
    margin: 10,
  },
  card: {
    margin: 10,
  },
  title: {
    marginBottom: 10,
  },
  summary: {
    marginBottom: 10,
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  chip: {
    height: 28,
  },
  stats: {
    color: '#666',
  },
  empty: {
    padding: 20,
    alignItems: 'center',
  },
});

