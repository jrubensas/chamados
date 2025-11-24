import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, List, Switch, Divider, Avatar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';

export default function ProfileScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme, colors } = useTheme();

  // Check if user is admin - either system admin or corporation admin
  const isSystemAdmin = user?.is_superuser || user?.is_staff;
  const isCorpAdmin = user?.corporations?.some((corp: any) => corp.is_admin === true) || false;
  const isAdmin = isSystemAdmin || isCorpAdmin;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card style={[styles.profileCard, { backgroundColor: colors.surface }]}>
        <Card.Content style={styles.profileContent}>
          <Avatar.Text
            size={80}
            label={`${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`}
            style={{ backgroundColor: colors.primary }}
          />
          <View style={styles.userInfo}>
            <Text variant="headlineSmall" style={{ color: colors.text }}>
              {user?.first_name} {user?.last_name}
            </Text>
            <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
              {user?.email}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              @{user?.username}
            </Text>
          </View>
        </Card.Content>
      </Card>

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <List.Item
            title={t('profile.editProfile', 'Editar Perfil')}
            description={t('profile.editProfileDescription', 'Editar seus dados pessoais e alterar senha')}
            left={(props) => (
              <List.Icon {...props} icon="account-edit" color={colors.primary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('EditProfile')}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
          <Divider />
          <List.Item
            title={t('profile.theme')}
            description={isDark ? t('profile.darkTheme') : t('profile.lightTheme')}
            left={(props) => (
              <List.Icon {...props} icon={isDark ? 'weather-night' : 'weather-sunny'} color={colors.primary} />
            )}
            right={() => (
              <Switch value={isDark} onValueChange={toggleTheme} />
            )}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
        </Card.Content>
      </Card>

      {isAdmin && (
        <Card style={[styles.card, { backgroundColor: colors.surface }]}>
          <Card.Content>
            <List.Item
              title={t('admin.adminPanel')}
              description={t('admin.manageSystem')}
              left={(props) => (
                <List.Icon {...props} icon="shield-crown" color={colors.accent} />
              )}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => navigation.navigate('Admin')}
              titleStyle={{ color: colors.text }}
              descriptionStyle={{ color: colors.textSecondary }}
            />
          </Card.Content>
        </Card>
      )}

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <List.Item
            title={t('profile.settings')}
            description={t('profile.appSettings')}
            left={(props) => (
              <List.Icon {...props} icon="cog" color={colors.textSecondary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('Settings')}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
          <Divider />
          <List.Item
            title={t('profile.about')}
            description={t('profile.appInfo')}
            left={(props) => (
              <List.Icon {...props} icon="information" color={colors.textSecondary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('About')}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        onPress={logout}
        style={[styles.logoutButton, { backgroundColor: colors.error }]}
        buttonColor={colors.error}
        textColor="#FFFFFF"
      >
        {t('common.logout')}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  profileCard: {
    marginBottom: 16,
    elevation: 2,
  },
  profileContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  userInfo: {
    marginTop: 16,
    alignItems: 'center',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  logoutButton: {
    marginTop: 24,
    marginBottom: 16,
  },
});

