import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ScrollView, Modal } from 'react-native';
import { Card, Text, FAB, Chip, Searchbar, Button, IconButton, Divider, Checkbox } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import { ticketWebSocket } from '../../services/websocket';

interface FilterState {
  statuses: {
    open: boolean;
    in_progress: boolean;
    closed: boolean;
  };
  priorities: {
    low: boolean;
    medium: boolean;
    high: boolean;
    urgent: boolean;
  };
  queueIds: number[];
}

export default function TicketsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [allTickets, setAllTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingQueues, setLoadingQueues] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [queues, setQueues] = useState<any[]>([]);
  const [userQueueIds, setUserQueueIds] = useState<number[]>([]);
  
  // Check if user is admin
  const isSystemAdmin = user?.is_superuser || user?.is_staff;
  const isCorpAdmin = user?.corporations?.some((corp: any) => corp.is_admin === true) || false;
  const isAdmin = isSystemAdmin || isCorpAdmin;
  
  // Filter state - padrão: closed desmarcado, apenas filas do usuário
  const [filters, setFilters] = useState<FilterState>({
    statuses: {
      open: true,
      in_progress: true,
      closed: false, // Por padrão, tickets fechados não são mostrados
    },
    priorities: {
      low: true,
      medium: true,
      high: true,
      urgent: true,
    },
    queueIds: [], // Será preenchido com as filas do usuário após carregar
  });

  // Carregar filas do usuário
  const loadQueues = useCallback(async () => {
    try {
      setLoadingQueues(true);
      const response = await api.get('/tickets/queues/');
      const queuesData = response.data.results || response.data;
      setQueues(queuesData.filter((q: any) => q.is_active));
      
      // Obter IDs das filas do usuário
      const queueIds = queuesData
        .filter((q: any) => q.is_active)
        .map((q: any) => q.id);
      setUserQueueIds(queueIds);
      
      // Definir filtro padrão com as filas do usuário
      setFilters(prev => ({
        ...prev,
        queueIds: queueIds,
      }));
    } catch (error) {
      console.error('Error loading queues:', error);
    } finally {
      setLoadingQueues(false);
    }
  }, []);

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      // Construir parâmetros de filtro
      const params: any = {};
      
      // Filtro por status
      const statusFilter = [];
      if (filters.statuses.open) statusFilter.push('open');
      if (filters.statuses.in_progress) statusFilter.push('in_progress');
      if (filters.statuses.closed) statusFilter.push('closed');
      
      if (statusFilter.length > 0) {
        params.status = statusFilter.join(',');
      }
      
      // Filtro por prioridade
      const priorityFilter = [];
      if (filters.priorities.low) priorityFilter.push('low');
      if (filters.priorities.medium) priorityFilter.push('medium');
      if (filters.priorities.high) priorityFilter.push('high');
      if (filters.priorities.urgent) priorityFilter.push('urgent');
      
      if (priorityFilter.length > 0 && priorityFilter.length < 4) {
        params.priority = priorityFilter.join(',');
      }
      
      const response = await api.get('/tickets/', { params });
      const ticketsData = response.data.results || response.data;
      setAllTickets(ticketsData);
      
      // Aplicar filtro por fila (filtro local)
      let filtered = ticketsData;
      
      // Se nenhuma fila estiver selecionada, não mostrar nenhum ticket (exceto se admin vendo todos)
      if (filters.queueIds.length === 0 && queues.length > 0 && !isAdmin) {
        filtered = [];
      } else if (filters.queueIds.length > 0 && filters.queueIds.length < queues.length) {
        // Filtrar apenas se nem todas as filas estiverem selecionadas
        filtered = ticketsData.filter((ticket: any) => {
          if (!ticket.queues || ticket.queues.length === 0) {
            // Tickets sem fila: mostrar apenas se admin
            return isAdmin;
          }
          // Verificar se alguma fila do ticket está nas filas selecionadas
          return ticket.queues.some((queue: any) => {
            if (typeof queue === 'string') {
              // Formato antigo: array de strings (nome)
              const queueObj = queues.find(q => q.name === queue);
              return queueObj && filters.queueIds.includes(queueObj.id);
            } else {
              // Formato novo: array de objetos {id, name}
              return queue && queue.id && filters.queueIds.includes(queue.id);
            }
          });
        });
      }
      
      setTickets(filtered);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, queues, isAdmin]);

  useEffect(() => {
    loadQueues();
  }, [loadQueues]);

  useEffect(() => {
    // Carregar tickets quando os filtros mudarem
    if (!loadingQueues && userQueueIds.length > 0) {
      loadTickets();
    }
  }, [loadTickets, loadingQueues]);

  useEffect(() => {
    // Conectar ao WebSocket para receber atualizações em tempo real
    ticketWebSocket.connect();
    
    // Listener para atualizações de tickets
    const unsubscribeUpdate = ticketWebSocket.on('ticket_update', (data) => {
      setAllTickets((prevTickets: any[]) => {
        const index = prevTickets.findIndex((t: any) => t.id === data.id);
        if (index !== -1) {
          const updated = [...prevTickets];
          updated[index] = data;
          return updated;
        }
        return prevTickets;
      });
    });
    
    // Listener para novos tickets
    const unsubscribeCreate = ticketWebSocket.on('ticket_created', (data) => {
      setAllTickets((prevTickets: any[]) => {
        const exists = prevTickets.some((t: any) => t.id === data.id);
        if (!exists) {
          return [data, ...prevTickets];
        }
        return prevTickets;
      });
    });
    
    return () => {
      unsubscribeUpdate();
      unsubscribeCreate();
      ticketWebSocket.disconnect();
    };
  }, []);

  // Recarregar quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      if (!loadingQueues && userQueueIds.length > 0) {
        loadTickets();
      }
      if (!ticketWebSocket.isConnected()) {
        ticketWebSocket.connect();
      }
    }, [loadTickets, loadingQueues, userQueueIds.length])
  );

  // Aplicar filtros locais (fila e busca)
  const filteredTickets = tickets.filter((ticket: any) => {
    // Filtro de busca
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        ticket.ticket_number?.toLowerCase().includes(query) ||
        ticket.title?.toLowerCase().includes(query) ||
        ticket.customer_name?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return colors.open;
      case 'in_progress':
        return colors.inProgress;
      case 'closed':
        return colors.closed;
      default:
        return colors.textSecondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return colors.low;
      case 'medium':
        return colors.medium;
      case 'high':
        return colors.high;
      case 'urgent':
        return colors.urgent;
      default:
        return colors.textSecondary;
    }
  };

  const toggleStatusFilter = (status: 'open' | 'in_progress' | 'closed') => {
    setFilters(prev => ({
      ...prev,
      statuses: {
        ...prev.statuses,
        [status]: !prev.statuses[status],
      },
    }));
  };

  const togglePriorityFilter = (priority: 'low' | 'medium' | 'high' | 'urgent') => {
    setFilters(prev => ({
      ...prev,
      priorities: {
        ...prev.priorities,
        [priority]: !prev.priorities[priority],
      },
    }));
  };

  const toggleQueueFilter = (queueId: number) => {
    setFilters(prev => {
      const queueIds = prev.queueIds.includes(queueId)
        ? prev.queueIds.filter(id => id !== queueId)
        : [...prev.queueIds, queueId];
      return {
        ...prev,
        queueIds,
      };
    });
  };

  const clearFilters = () => {
    setFilters({
      statuses: {
        open: true,
        in_progress: true,
        closed: false,
      },
      priorities: {
        low: true,
        medium: true,
        high: true,
        urgent: true,
      },
      queueIds: userQueueIds,
    });
    setSearchQuery('');
  };

  const renderTicket = ({ item }: any) => (
    <Card
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('TicketDetail', { ticketId: item.id })}
    >
      <Card.Content>
        <View style={styles.ticketHeader}>
          <View style={styles.ticketInfo}>
            <Text variant="titleMedium" style={{ color: colors.text }}>
              {item.ticket_number}
            </Text>
            <Text variant="bodyMedium" style={{ color: colors.text }}>
              {item.title}
            </Text>
            {item.customer_name && (
              <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                {t('tickets.customer')}: {item.customer_name}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.chips}>
          <Chip
            icon="circle"
            style={[styles.chip, { backgroundColor: getStatusColor(item.status) }]}
            textStyle={{ color: '#FFFFFF' }}
          >
            {t(`tickets.${item.status}`)}
          </Chip>
          {item.priority && (
            <Chip
              icon="flag"
              style={[styles.chip, { backgroundColor: getPriorityColor(item.priority) }]}
              textStyle={{ color: '#FFFFFF' }}
            >
              {t(`tickets.${item.priority}`)}
            </Chip>
          )}
          {item.queues && item.queues.length > 0 && (
            <Chip
              icon="view-list"
              style={[styles.chip, { backgroundColor: colors.textSecondary }]}
              textStyle={{ color: '#FFFFFF' }}
            >
              {item.queues[0]}
            </Chip>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder={t('common.search')}
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        <IconButton
          icon="filter"
          size={24}
          iconColor={colors.primary}
          onPress={() => setShowFilters(true)}
        />
      </View>
      
      <FlatList
        data={filteredTickets}
        renderItem={renderTicket}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => loadTickets()} />
        }
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
                {t('tickets.noTicketsFound', 'Nenhum ticket encontrado')}
              </Text>
            </View>
          ) : null
        }
      />
      
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateTicket')}
      />

      {/* Modal de Filtros */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text variant="titleLarge" style={{ color: colors.text }}>
                {t('tickets.filters', 'Filtros')}
              </Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowFilters(false)}
                iconColor={colors.text}
              />
            </View>
            
            <ScrollView style={styles.modalBody}>
              {/* Filtro por Status */}
              <Text variant="titleMedium" style={[styles.filterSectionTitle, { color: colors.text }]}>
                {t('tickets.status')}
              </Text>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.statuses.open ? 'checked' : 'unchecked'}
                  onPress={() => toggleStatusFilter('open')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => toggleStatusFilter('open')}>
                  {t('tickets.open')}
                </Text>
              </View>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.statuses.in_progress ? 'checked' : 'unchecked'}
                  onPress={() => toggleStatusFilter('in_progress')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => toggleStatusFilter('in_progress')}>
                  {t('tickets.inProgress')}
                </Text>
              </View>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.statuses.closed ? 'checked' : 'unchecked'}
                  onPress={() => toggleStatusFilter('closed')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => toggleStatusFilter('closed')}>
                  {t('tickets.closed')}
                </Text>
              </View>

              <Divider style={styles.divider} />

              {/* Filtro por Prioridade */}
              <Text variant="titleMedium" style={[styles.filterSectionTitle, { color: colors.text }]}>
                {t('tickets.priority')}
              </Text>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.priorities.low ? 'checked' : 'unchecked'}
                  onPress={() => togglePriorityFilter('low')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => togglePriorityFilter('low')}>
                  {t('tickets.low')}
                </Text>
              </View>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.priorities.medium ? 'checked' : 'unchecked'}
                  onPress={() => togglePriorityFilter('medium')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => togglePriorityFilter('medium')}>
                  {t('tickets.medium')}
                </Text>
              </View>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.priorities.high ? 'checked' : 'unchecked'}
                  onPress={() => togglePriorityFilter('high')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => togglePriorityFilter('high')}>
                  {t('tickets.high')}
                </Text>
              </View>
              <View style={styles.filterRow}>
                <Checkbox
                  status={filters.priorities.urgent ? 'checked' : 'unchecked'}
                  onPress={() => togglePriorityFilter('urgent')}
                  color={colors.primary}
                />
                <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => togglePriorityFilter('urgent')}>
                  {t('tickets.urgent')}
                </Text>
              </View>

              <Divider style={styles.divider} />

              {/* Filtro por Fila */}
              <Text variant="titleMedium" style={[styles.filterSectionTitle, { color: colors.text }]}>
                {t('tickets.queue')}
              </Text>
              {queues.map((queue) => (
                <View key={queue.id} style={styles.filterRow}>
                  <Checkbox
                    status={filters.queueIds.includes(queue.id) ? 'checked' : 'unchecked'}
                    onPress={() => toggleQueueFilter(queue.id)}
                    color={colors.primary}
                  />
                  <Text style={[styles.filterLabel, { color: colors.text }]} onPress={() => toggleQueueFilter(queue.id)}>
                    {queue.name}
                  </Text>
                </View>
              ))}

              <Divider style={styles.divider} />

              <Button
                mode="outlined"
                onPress={clearFilters}
                style={styles.clearButton}
              >
                {t('common.clearFilters', 'Limpar Filtros')}
              </Button>
            </ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
              <Button
                mode="contained"
                onPress={() => setShowFilters(false)}
                style={[styles.applyButton, { backgroundColor: colors.primary }]}
                labelStyle={{ color: colors.onPrimary }}
              >
                {t('common.apply', 'Aplicar')}
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  searchbar: {
    flex: 1,
    margin: 8,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  ticketInfo: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 4,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalBody: {
    padding: 16,
    maxHeight: '70%',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopWidth: 1,
  },
  filterSectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  filterLabel: {
    marginLeft: 8,
    fontSize: 16,
  },
  divider: {
    marginVertical: 16,
  },
  clearButton: {
    marginTop: 8,
  },
  applyButton: {
    minWidth: 120,
  },
});
