import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function KnowledgeDetailScreen({ route }: any) {
  const { t } = useTranslation();
  const { articleId } = route.params;
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArticle();
  }, []);

  const loadArticle = async () => {
    try {
      const response = await api.get(`/knowledge/articles/${articleId}/`);
      setArticle(response.data);
      
      // Increment view count
      await api.post(`/knowledge/articles/${articleId}/view/`);
    } catch (error) {
      console.error('Error loading article:', error);
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: 'Erro ao carregar artigo',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkHelpful = async () => {
    try {
      await api.post(`/knowledge/articles/${articleId}/mark_helpful/`);
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: 'Marcado como útil',
      });
      loadArticle();
    } catch (error) {
      console.error('Error marking helpful:', error);
    }
  };

  if (loading || !article) {
    return (
      <View style={styles.container}>
        <Text>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        {article.title}
      </Text>
      
      {article.category_name && (
        <Chip style={styles.chip}>{article.category_name}</Chip>
      )}
      
      {article.tags && article.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {article.tags.map((tag: any, index: number) => (
            <Chip key={index} style={styles.tag}>{tag.name}</Chip>
          ))}
        </View>
      )}
      
      <Text variant="bodyLarge" style={styles.content}>
        {article.content}
      </Text>
      
      {article.summary && (
        <View style={styles.summaryContainer}>
          <Text variant="titleMedium" style={styles.summaryTitle}>
            Sumário
          </Text>
          <Text variant="bodyMedium">{article.summary}</Text>
        </View>
      )}
      
      <View style={styles.statsContainer}>
        <Text variant="bodySmall">
          Visualizações: {article.views_count}
        </Text>
        <Text variant="bodySmall" style={styles.statsRight}>
          Útil: {article.helpful_count}
        </Text>
      </View>
      
      <Button
        mode="outlined"
        onPress={handleMarkHelpful}
        style={styles.button}
      >
        Marcar como Útil
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    marginBottom: 15,
  },
  chip: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  tag: {
    marginRight: 5,
    marginBottom: 5,
  },
  content: {
    marginBottom: 20,
    lineHeight: 24,
  },
  summaryContainer: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  summaryTitle: {
    marginBottom: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  statsRight: {
    textAlign: 'right',
  },
  button: {
    marginTop: 10,
  },
});


