import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, List, Switch, Divider, useTheme as usePaperTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';

export default function SettingsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { isDark, toggleTheme, colors } = useTheme();
  const paperTheme = usePaperTheme();

  // Example settings - you can expand these
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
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

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <List.Item
            title={t('profile.notifications')}
            description={t('profile.enableNotifications')}
            left={(props) => (
              <List.Icon {...props} icon="bell" color={colors.textSecondary} />
            )}
            right={() => (
              <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} />
            )}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
          <Divider />
          <List.Item
            title={t('profile.emailNotifications')}
            description={t('profile.receiveEmailUpdates')}
            left={(props) => (
              <List.Icon {...props} icon="email" color={colors.textSecondary} />
            )}
            right={() => (
              <Switch value={emailNotifications} onValueChange={setEmailNotifications} />
            )}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
        </Card.Content>
      </Card>

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <List.Item
            title={t('profile.language')}
            description={t('profile.selectLanguage')}
            left={(props) => (
              <List.Icon {...props} icon="translate" color={colors.textSecondary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Implement language selection
              console.log('Language selection not yet implemented');
            }}
            titleStyle={{ color: colors.text }}
            descriptionStyle={{ color: colors.textSecondary }}
          />
        </Card.Content>
      </Card>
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
  card: {
    marginBottom: 16,
    elevation: 2,
  },
});


