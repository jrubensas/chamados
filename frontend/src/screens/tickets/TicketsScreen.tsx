import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB, Chip, Searchbar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import { useCallback } from 'react';
import { ticketWebSocket } from '../../services/websocket';

export default function TicketsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/tickets/');
      setTickets(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Carregar tickets inicialmente
    loadTickets();
    
    // Conectar ao WebSocket para receber atualizações em tempo real
    ticketWebSocket.connect();
    
    // Listener para atualizações de tickets
    const unsubscribeUpdate = ticketWebSocket.on('ticket_update', (data) => {
      setTickets((prevTickets: any[]) => {
        const index = prevTickets.findIndex((t: any) => t.id === data.id);
        if (index !== -1) {
          // Atualizar ticket existente
          const updated = [...prevTickets];
          updated[index] = data;
          return updated;
        }
        return prevTickets;
      });
    });
    
    // Listener para novos tickets
    const unsubscribeCreate = ticketWebSocket.on('ticket_created', (data) => {
      setTickets((prevTickets: any[]) => {
        // Verificar se o ticket já existe (evitar duplicatas)
        const exists = prevTickets.some((t: any) => t.id === data.id);
        if (!exists) {
          // Adicionar novo ticket no início da lista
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
  }, []); // Executar apenas uma vez na montagem

  // Recarregar quando a tela receber foco (apenas uma vez)
  useFocusEffect(
    useCallback(() => {
      loadTickets();
      // Reconectar WebSocket se necessário
      if (!ticketWebSocket.isConnected()) {
        ticketWebSocket.connect();
      }
    }, [loadTickets])
  );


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

  const filteredTickets = tickets.filter((ticket: any) =>
    ticket.ticket_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        data={filteredTickets}
        renderItem={renderTicket}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadTickets} />
        }
        contentContainerStyle={styles.list}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateTicket')}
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
});
