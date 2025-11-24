import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Pressable } from 'react-native';
import { Card, Text, Button, FAB, Chip, IconButton, Searchbar, Menu } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function UsersScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuVisible, setMenuVisible] = useState<{ [key: number]: boolean }>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUserActive, setSelectedUserActive] = useState<boolean>(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/corporations/users/');
      setUsers(response.data.results || response.data);
    } catch (error: any) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Recarregar quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [loadUsers])
  );


  const toggleUserStatus = async (userId: number, isActive: boolean) => {
    setSelectedUserId(userId);
    setSelectedUserActive(isActive);
    setShowConfirmDialog(true);
  };

  const executeToggleUserStatus = async () => {
    if (selectedUserId === null) return;
    
    try {
      await api.patch(`/corporations/users/${selectedUserId}/`, { is_active: !selectedUserActive });
      loadUsers();
      setShowConfirmDialog(false);
      setSelectedUserId(null);
    } catch (error) {
      console.error('Error toggling user status:', error);
      setShowConfirmDialog(false);
      setSelectedUserId(null);
    }
  };

  const filteredUsers = users.filter((u: any) =>
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `${u.first_name} ${u.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderUser = ({ item }: any) => {
    const isMenuVisible = menuVisible[item.id] || false;
    
    return (
      <Pressable
        onPress={() => navigation.navigate('CreateUser', { userId: item.id })}
        style={({ pressed }) => [
          styles.cardPressable,
          pressed && { opacity: 0.7 }
        ]}
      >
        <Card style={[styles.card, { backgroundColor: colors.surface }]}>
          <Card.Content>
            <View style={styles.userHeader}>
              <View style={styles.userInfo}>
                <Text variant="titleMedium" style={{ color: colors.text }}>
                  {item.first_name} {item.last_name}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                  {item.email}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                  @{item.username}
                </Text>
              </View>
              <Menu
                visible={isMenuVisible}
                onDismiss={() => setMenuVisible({ ...menuVisible, [item.id]: false })}
                anchor={
                  <IconButton
                    icon="dots-vertical"
                    onPress={(e) => {
                      e?.stopPropagation?.();
                      setMenuVisible({ ...menuVisible, [item.id]: true });
                    }}
                  />
                }
              >
                <Menu.Item
                  onPress={() => {
                    setMenuVisible({ ...menuVisible, [item.id]: false });
                    navigation.navigate('CreateUser', { userId: item.id });
                  }}
                  title={t('common.edit')}
                  leadingIcon="pencil"
                />
                <Menu.Item
                  onPress={() => {
                    setMenuVisible({ ...menuVisible, [item.id]: false });
                    toggleUserStatus(item.id, item.is_active);
                  }}
                  title={item.is_active ? t('admin.deactivate') : t('admin.activate')}
                  leadingIcon={item.is_active ? 'account-off' : 'account-check'}
                />
              </Menu>
            </View>
            <View style={styles.chips}>
              {item.is_superuser && (
                <Chip icon="shield-crown" style={[styles.chip, { backgroundColor: colors.accent }]}>
                  {t('admin.superuser')}
                </Chip>
              )}
              {item.is_active ? (
                <Chip icon="check-circle" style={[styles.chip, { backgroundColor: colors.success }]}>
                  {t('admin.active')}
                </Chip>
              ) : (
                <Chip icon="close-circle" style={[styles.chip, { backgroundColor: colors.error }]}>
                  {t('admin.inactive')}
                </Chip>
              )}
            </View>
          </Card.Content>
        </Card>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Searchbar
        placeholder={t('common.search')}
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />
      <FlatList
        data={filteredUsers}
        renderItem={renderUser}
        keyExtractor={(item: any) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadUsers} />
        }
        contentContainerStyle={styles.list}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('CreateUser')}
      />
      
      <ConfirmDialog
        visible={showConfirmDialog}
        title={t('common.confirm', 'Confirmar')}
        message={selectedUserActive 
          ? t('admin.confirmDeactivateUser', 'Deseja desativar este usuário?')
          : t('admin.confirmActivateUser', 'Deseja ativar este usuário?')}
        onConfirm={executeToggleUserStatus}
        onCancel={() => {
          setShowConfirmDialog(false);
          setSelectedUserId(null);
        }}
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
  cardPressable: {
    marginBottom: 12,
  },
  card: {
    elevation: 2,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userInfo: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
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
