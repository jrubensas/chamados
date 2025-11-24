import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList, Alert, Platform } from 'react-native';
import { Text, Button, Chip, Card } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import HtmlRenderer from '../../components/HtmlRenderer';
import RichTextEditor from '../../components/RichTextEditor';

export default function TicketDetailScreen({ route, navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { ticketId } = route.params;
  const [ticket, setTicket] = useState<any>(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTicket();
    loadComments();
  }, []);

  const loadTicket = async () => {
    try {
      const response = await api.get(`/tickets/${ticketId}/`);
      setTicket(response.data);
    } catch (error) {
      console.error('Error loading ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const response = await api.get(`/tickets/${ticketId}/comments/`);
      setComments(response.data);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/tickets/upload-file/', formData);
      
      if (!response.data || !response.data.url) {
        throw new Error('Resposta do servidor não contém URL do arquivo');
      }
      
      return response.data.url;
    } catch (error: any) {
      console.error('Error uploading file:', error);
      const errorMessage = error.response?.data?.error || error.message || t('common.errorUploadingFile');
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: errorMessage,
      });
      throw error;
    }
  };

  // Função para verificar se o HTML tem conteúdo real (texto)
  const hasHtmlContent = (html: string): boolean => {
    if (!html || !html.trim()) return false;
    // Remove tags HTML e espaços, verifica se sobra texto
    const textContent = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
    return textContent.length > 0;
  };

  const handleAddComment = async () => {
    if (!hasHtmlContent(commentText)) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: t('tickets.commentRequired', 'Por favor, digite um comentário'),
      });
      return;
    }

    // Confirmação antes de adicionar comentário
    const confirmed = await new Promise<boolean>((resolve) => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        // Fallback para web usando window.confirm
        const result = window.confirm(
          `${t('common.confirm', 'Confirmar')}\n\n${t('tickets.confirmAddComment', 'Deseja adicionar este comentário?')}`
        );
        resolve(result);
      } else {
        // Usar Alert.alert para mobile
        Alert.alert(
          t('common.confirm', 'Confirmar'),
          t('tickets.confirmAddComment', 'Deseja adicionar este comentário?'),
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
      await executeAddComment();
    }
  };

  const executeAddComment = async () => {
    setSubmitting(true);
    const commentToSend = commentText; // Salvar o comentário antes de limpar
    try {
      await api.post(`/tickets/${ticketId}/add_comment/`, {
        comment: commentToSend,
        is_internal: false,
      });
      // Limpar o campo imediatamente
      setCommentText('');
      
      // Recarregar comentários e ticket em paralelo (mais rápido)
      await Promise.all([
        loadComments(),
        loadTicket()
      ]);
      
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('tickets.commentAdded', 'Comentário adicionado'),
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || t('tickets.errorAddingComment', 'Erro ao adicionar comentário'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseTicket = async () => {
    // Confirmação antes de fechar ticket
    const confirmed = await new Promise<boolean>((resolve) => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        // Fallback para web usando window.confirm
        const result = window.confirm(
          `${t('common.confirm', 'Confirmar')}\n\n${t('tickets.confirmCloseTicket', 'Deseja fechar este ticket?')}`
        );
        resolve(result);
      } else {
        // Usar Alert.alert para mobile
        Alert.alert(
          t('common.confirm', 'Confirmar'),
          t('tickets.confirmCloseTicket', 'Deseja fechar este ticket?'),
          [
            {
              text: t('common.cancel', 'Cancelar'),
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: t('common.confirm', 'Confirmar'),
              style: 'destructive',
              onPress: () => resolve(true),
            },
          ]
        );
      }
    });

    if (confirmed) {
      await executeCloseTicket();
    }
  };

  const executeCloseTicket = async () => {
    setSubmitting(true);
    
    // Iniciar requisição sem await - navegação otimista
    const closePromise = api.post(`/tickets/${ticketId}/close/`);
    
    // Navegar imediatamente (não esperar resposta)
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('TicketsList');
    }
    
    // Processar resposta em background
    closePromise
      .then(() => {
        // Sucesso - mostrar toast
        Toast.show({
          type: 'success',
          text1: t('common.success'),
          text2: t('tickets.ticketClosed', 'Ticket fechado'),
        });
      })
      .catch((error: any) => {
        // Erro - mostrar notificação
        Toast.show({
          type: 'error',
          text1: t('common.error'),
          text2: error.response?.data?.error || t('tickets.errorClosingTicket', 'Erro ao fechar ticket'),
        });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  if (loading || !ticket) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>{t('common.loading')}</Text>
      </View>
    );
  }

  const statusColors: any = {
    open: colors.open,
    in_progress: colors.inProgress,
    waiting: colors.waiting,
    resolved: colors.resolved,
    closed: colors.closed,
    cancelled: colors.cancelled,
  };

  const priorityColors: any = {
    low: colors.low,
    medium: colors.medium,
    high: colors.high,
    urgent: colors.urgent,
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={{ color: colors.text }}>
          {ticket.ticket_number}
        </Text>
        <View style={styles.badges}>
          <Chip
            style={[styles.badge, { backgroundColor: statusColors[ticket.status] || '#ccc' }]}
            textStyle={styles.badgeText}
          >
            {t(`tickets.${ticket.status}`)}
          </Chip>
          <Chip
            style={[styles.badge, { backgroundColor: priorityColors[ticket.priority] || '#ccc' }]}
            textStyle={styles.badgeText}
          >
            {t(`tickets.${ticket.priority}`)}
          </Chip>
        </View>
      </View>

      {/* Informações do Cliente e Data de Abertura */}
      <Card style={[styles.infoCard, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <Text variant="bodySmall" style={{ color: colors.text, marginBottom: 8 }}>
            <Text style={[styles.label, { color: colors.text }]}>{t('tickets.customer')}: </Text>
            {ticket.customer_name} ({ticket.customer_email})
          </Text>
          {ticket.customer_phone && (
            <Text variant="bodySmall" style={{ color: colors.text, marginBottom: 8 }}>
              <Text style={[styles.label, { color: colors.text }]}>{t('tickets.customerPhone')}: </Text>
              {ticket.customer_phone}
            </Text>
          )}
          <Text variant="bodySmall" style={{ color: colors.text, marginBottom: 8 }}>
            <Text style={[styles.label, { color: colors.text }]}>{t('tickets.openedAt', 'Aberto em')}: </Text>
            {new Date(ticket.opened_at).toLocaleString('pt-BR')}
          </Text>
          {ticket.assigned_to_name && (
            <Text variant="bodySmall" style={{ color: colors.text }}>
              <Text style={[styles.label, { color: colors.text }]}>{t('tickets.assignedTo')}: </Text>
              {ticket.assigned_to_name}
            </Text>
          )}
        </Card.Content>
      </Card>

      <Text variant="titleLarge" style={[styles.title, { color: colors.text }]}>
        {ticket.title}
      </Text>

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <View style={[styles.commentHeader, { borderBottomColor: colors.border }]}>
            <Text variant="bodySmall" style={[styles.commentAuthor, { color: colors.text }]}>
              {ticket.created_by_name || t('tickets.system', 'Sistema')}
            </Text>
            <Text variant="bodySmall" style={[styles.commentDate, { color: colors.textSecondary }]}>
              {new Date(ticket.opened_at).toLocaleString('pt-BR')}
            </Text>
          </View>
          <View style={styles.commentContent}>
            <HtmlRenderer html={ticket.description || ''} />
          </View>
        </Card.Content>
      </Card>

      <View style={styles.section}>
        <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('tickets.comments', 'Comentários')} ({comments.length})
        </Text>
        <FlatList
          data={comments}
          renderItem={({ item }: any) => (
            <Card style={[styles.commentCard, { backgroundColor: colors.surface }]}>
              <Card.Content>
                <View style={[styles.commentHeader, { borderBottomColor: colors.border }]}>
                  <Text variant="bodySmall" style={[styles.commentAuthor, { color: colors.text }]}>
                    {item.user_name || t('tickets.system', 'Sistema')}
                  </Text>
                  <Text variant="bodySmall" style={[styles.commentDate, { color: colors.textSecondary }]}>
                    {new Date(item.created_at).toLocaleString('pt-BR')}
                  </Text>
                </View>
                <View style={styles.commentContent}>
                  <HtmlRenderer html={item.comment || ''} />
                </View>
              </Card.Content>
            </Card>
          )}
          keyExtractor={(item: any) => item.id.toString()}
          scrollEnabled={false}
        />
      </View>

      <View style={styles.section}>
        <Text variant="bodyMedium" style={[styles.label, { color: colors.text, marginBottom: 10 }]}>
          {t('tickets.addComment', 'Adicionar comentário')}
        </Text>
        <RichTextEditor
          value={commentText}
          onChange={setCommentText}
          placeholder={t('tickets.commentPlaceholder', 'Digite seu comentário...')}
          onFileUpload={handleFileUpload}
        />
        <Button
          mode="contained"
          onPress={handleAddComment}
          loading={submitting}
          disabled={!hasHtmlContent(commentText) || submitting}
          style={[styles.commentButton, { backgroundColor: colors.primary }]}
          labelStyle={{ color: colors.onPrimary }}
        >
          {t('tickets.addComment', 'Adicionar Comentário')}
        </Button>
      </View>

      <View style={styles.actions}>
        <Button
          mode="contained"
          onPress={handleCloseTicket}
          disabled={ticket.status === 'closed'}
          style={[styles.actionButton, { backgroundColor: colors.error }]}
          labelStyle={{ color: '#FFFFFF' }}
        >
          {t('tickets.closeTicket', 'Fechar Ticket')}
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 15,
  },
  badges: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 10,
  },
  badge: {
    height: 32,
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    marginBottom: 15,
  },
  card: {
    marginBottom: 15,
  },
  infoCard: {
    marginBottom: 15,
  },
  info: {
    marginBottom: 20,
    gap: 5,
  },
  label: {
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 10,
  },
  commentCard: {
    marginBottom: 10,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    marginBottom: 12,
    borderBottomWidth: 1,
  },
  commentAuthor: {
    fontWeight: 'bold',
    flex: 1,
  },
  commentDate: {
    marginLeft: 8,
  },
  commentContent: {
    marginTop: 4,
  },
  commentButton: {
    marginTop: 10,
    marginBottom: 10,
  },
  actions: {
    marginTop: 20,
    marginBottom: 20,
  },
  actionButton: {
    marginBottom: 10,
  },
});
