import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { Text, Card, List, Divider, useTheme as usePaperTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';

export default function AboutScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const paperTheme = usePaperTheme();

  const appVersion = '1.0.0';
  const appName = 'Ticket System';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content style={styles.appInfo}>
          <Text variant="headlineSmall" style={[styles.appName, { color: colors.text }]}>
            {appName}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
            {t('profile.version')}: {appVersion}
          </Text>
        </Card.Content>
      </Card>

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('profile.aboutApp')}
          </Text>
          <Text variant="bodyMedium" style={[styles.description, { color: colors.textSecondary }]}>
            {t('profile.appDescription')}
          </Text>
        </Card.Content>
      </Card>

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <List.Item
            title={t('profile.privacyPolicy')}
            left={(props) => (
              <List.Icon {...props} icon="shield-lock" color={colors.textSecondary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Open privacy policy URL
              console.log('Privacy policy not yet implemented');
            }}
            titleStyle={{ color: colors.text }}
          />
          <Divider />
          <List.Item
            title={t('profile.termsOfService')}
            left={(props) => (
              <List.Icon {...props} icon="file-document" color={colors.textSecondary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Open terms of service URL
              console.log('Terms of service not yet implemented');
            }}
            titleStyle={{ color: colors.text }}
          />
          <Divider />
          <List.Item
            title={t('profile.support')}
            left={(props) => (
              <List.Icon {...props} icon="help-circle" color={colors.textSecondary} />
            )}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Open support URL or email
              console.log('Support not yet implemented');
            }}
            titleStyle={{ color: colors.text }}
          />
        </Card.Content>
      </Card>

      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <Text variant="bodySmall" style={[styles.copyright, { color: colors.textSecondary }]}>
            © {new Date().getFullYear()} {appName}. {t('profile.allRightsReserved')}.
          </Text>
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
  appInfo: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  appName: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  description: {
    lineHeight: 22,
  },
  copyright: {
    textAlign: 'center',
    paddingVertical: 8,
  },
});

