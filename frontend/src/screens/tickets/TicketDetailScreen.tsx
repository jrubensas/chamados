import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Text, Button, Chip, Card, Menu, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import HtmlRenderer from '../../components/HtmlRenderer';
import RichTextEditor from '../../components/RichTextEditor';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function TicketDetailScreen({ route, navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { ticketId } = route.params;
  const [ticket, setTicket] = useState<any>(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmCommentDialog, setShowConfirmCommentDialog] = useState(false);
  const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
  
  // Edit ticket fields
  const [editPriority, setEditPriority] = useState('medium');
  const [editQueueId, setEditQueueId] = useState<number | null>(null);
  const [editTagIds, setEditTagIds] = useState<number[]>([]);
  const [loadingQueues, setLoadingQueues] = useState(false);
  const [loadingTags, setLoadingTags] = useState(false);
  const [queues, setQueues] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [queueMenuVisible, setQueueMenuVisible] = useState(false);
  const [showConfirmSaveDialog, setShowConfirmSaveDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadTicket();
    loadComments();
    loadQueues();
    loadTags();
  }, []);

  useEffect(() => {
    if (ticket) {
      setEditPriority(ticket.priority || 'medium');
      // Get queue ID from ticket queues
      if (ticket.queues && ticket.queues.length > 0) {
        // Need to find queue by name
        const queueName = ticket.queues[0];
        const queue = queues.find(q => q.name === queueName);
        if (queue) {
          setEditQueueId(queue.id);
        }
      }
      // Get tag IDs from ticket tags
      if (ticket.tags && Array.isArray(ticket.tags)) {
        const tagIds: number[] = [];
        ticket.tags.forEach((tagName: string) => {
          const tag = tags.find(t => t.name === tagName);
          if (tag) {
            tagIds.push(tag.id);
          }
        });
        setEditTagIds(tagIds);
      }
    }
  }, [ticket, queues, tags]);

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

  const loadQueues = async () => {
    try {
      setLoadingQueues(true);
      const response = await api.get('/tickets/queues/');
      const queuesData = response.data.results || response.data;
      setQueues(queuesData.filter((q: any) => q.is_active));
    } catch (error) {
      console.error('Error loading queues:', error);
    } finally {
      setLoadingQueues(false);
    }
  };

  const loadTags = async () => {
    try {
      setLoadingTags(true);
      const response = await api.get('/tickets/tags/');
      const tagsData = response.data.results || response.data;
      setTags(tagsData);
    } catch (error) {
      console.error('Error loading tags:', error);
    } finally {
      setLoadingTags(false);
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

    // Mostrar diálogo de confirmação
    setShowConfirmCommentDialog(true);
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
    // Mostrar diálogo de confirmação
    setShowConfirmCloseDialog(true);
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

  const handleSaveChanges = async () => {
    setShowConfirmSaveDialog(true);
  };

  const executeSaveChanges = async () => {
    setSubmitting(true);
    try {
      const payload: any = {
        priority: editPriority,
      };

      if (editQueueId) {
        payload.queue = editQueueId;
      }

      if (editTagIds && editTagIds.length > 0) {
        payload.tags = editTagIds;
      }

      await api.patch(`/tickets/${ticketId}/`, payload);
      
      // Reload ticket to get updated data
      await loadTicket();
      
      setIsEditing(false);
      
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: t('tickets.ticketUpdated', 'Ticket atualizado com sucesso'),
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error.response?.data?.error || error.response?.data?.detail || t('common.errorSavingData'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTag = (tagId: number) => {
    setEditTagIds(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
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

      {/* Edição de Prioridade, Fila e Tags */}
      <Card style={[styles.infoCard, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <View style={styles.editHeader}>
            <Text variant="titleMedium" style={{ color: colors.text }}>
              {t('tickets.ticketSettings', 'Configurações do Ticket')}
            </Text>
            <Button
              mode={isEditing ? 'contained' : 'outlined'}
              onPress={() => setIsEditing(!isEditing)}
              compact
              style={{ marginLeft: 'auto' }}
            >
              {isEditing ? t('common.cancel') : t('common.edit')}
            </Button>
          </View>

          {isEditing && (
            <>
              <Divider style={styles.divider} />
              
              {/* Prioridade */}
              <Text variant="bodyMedium" style={[styles.label, { color: colors.text, marginTop: 16, marginBottom: 8 }]}>
                {t('tickets.priority')}
              </Text>
              <View style={styles.chipContainer}>
                {[
                  { value: 'low', label: t('tickets.low') },
                  { value: 'medium', label: t('tickets.medium') },
                  { value: 'high', label: t('tickets.high') },
                  { value: 'urgent', label: t('tickets.urgent') },
                ].map((priority) => (
                  <Chip
                    key={priority.value}
                    selected={editPriority === priority.value}
                    onPress={() => setEditPriority(priority.value)}
                    style={[
                      styles.chip,
                      editPriority === priority.value && { backgroundColor: priorityColors[priority.value] || colors.primary }
                    ]}
                    textStyle={{
                      color: editPriority === priority.value ? '#FFFFFF' : colors.text
                    }}
                  >
                    {priority.label}
                  </Chip>
                ))}
              </View>

              {/* Fila */}
              <Text variant="bodyMedium" style={[styles.label, { color: colors.text, marginTop: 16, marginBottom: 8 }]}>
                {t('tickets.queue')}
              </Text>
              <Menu
                visible={queueMenuVisible}
                onDismiss={() => setQueueMenuVisible(false)}
                anchor={
                  <Button
                    mode="outlined"
                    onPress={() => setQueueMenuVisible(true)}
                    style={styles.dropdown}
                    disabled={loadingQueues}
                  >
                    {queues.find(q => q.id === editQueueId)?.name || t('tickets.selectQueue', 'Selecionar Fila')}
                  </Button>
                }
              >
                <Menu.Item
                  onPress={() => {
                    setEditQueueId(null);
                    setQueueMenuVisible(false);
                  }}
                  title={t('common.none')}
                />
                {queues.map((queue) => (
                  <Menu.Item
                    key={queue.id}
                    onPress={() => {
                      setEditQueueId(queue.id);
                      setQueueMenuVisible(false);
                    }}
                    title={queue.name}
                  />
                ))}
              </Menu>

              {/* Tags */}
              <Text variant="bodyMedium" style={[styles.label, { color: colors.text, marginTop: 16, marginBottom: 8 }]}>
                {t('tickets.tags')}
              </Text>
              <View style={styles.chipContainer}>
                {tags.map((tag) => (
                  <Chip
                    key={tag.id}
                    selected={editTagIds.includes(tag.id)}
                    onPress={() => toggleTag(tag.id)}
                    style={[
                      styles.chip,
                      editTagIds.includes(tag.id) && { backgroundColor: tag.color || colors.primary }
                    ]}
                    textStyle={{
                      color: editTagIds.includes(tag.id) ? '#FFFFFF' : colors.text
                    }}
                  >
                    {tag.name}
                  </Chip>
                ))}
              </View>

              <Button
                mode="contained"
                onPress={handleSaveChanges}
                loading={submitting}
                disabled={submitting}
                style={[styles.saveButton, { backgroundColor: colors.primary }]}
                labelStyle={{ color: '#FFFFFF' }}
              >
                {t('common.save')}
              </Button>
            </>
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
      
      <ConfirmDialog
        visible={showConfirmCommentDialog}
        title={t('common.confirm', 'Confirmar')}
        message={t('tickets.confirmAddComment', 'Deseja adicionar este comentário?')}
        onConfirm={async () => {
          setShowConfirmCommentDialog(false);
          await executeAddComment();
        }}
        onCancel={() => setShowConfirmCommentDialog(false)}
      />
      
      <ConfirmDialog
        visible={showConfirmCloseDialog}
        title={t('common.confirm', 'Confirmar')}
        message={t('tickets.confirmCloseTicket', 'Deseja fechar este ticket?')}
        onConfirm={async () => {
          setShowConfirmCloseDialog(false);
          await executeCloseTicket();
        }}
        onCancel={() => setShowConfirmCloseDialog(false)}
        destructive={true}
      />

      <ConfirmDialog
        visible={showConfirmSaveDialog}
        title={t('common.confirm', 'Confirmar')}
        message={t('tickets.confirmUpdateTicket', 'Deseja salvar as alterações do ticket?')}
        onConfirm={async () => {
          setShowConfirmSaveDialog(false);
          await executeSaveChanges();
        }}
        onCancel={() => setShowConfirmSaveDialog(false)}
      />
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
  editHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  divider: {
    marginVertical: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  dropdown: {
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 16,
    marginBottom: 8,
  },
});
