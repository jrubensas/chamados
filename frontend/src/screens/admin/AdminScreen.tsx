import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, List, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';

export default function AdminScreen({ navigation }: any) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useAuth();

  const adminSections = [
    {
      title: t('admin.users'),
      icon: 'account-group',
      screen: 'Users',
      description: t('admin.manageUsers'),
    },
    {
      title: t('admin.corporations'),
      icon: 'office-building',
      screen: 'Corporations',
      description: t('admin.manageCorporations'),
    },
    {
      title: t('admin.tags'),
      icon: 'tag-multiple',
      screen: 'Tags',
      description: t('admin.manageTags'),
    },
    {
      title: t('admin.queues'),
      icon: 'view-list',
      screen: 'Queues',
      description: t('admin.manageQueues'),
    },
    {
      title: t('admin.productCategories'),
      icon: 'folder-multiple',
      screen: 'ProductCategories',
      description: t('admin.manageProductCategories'),
    },
    {
      title: t('admin.products'),
      icon: 'package-variant',
      screen: 'Products',
      description: t('admin.manageProducts'),
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <Text variant="headlineSmall" style={{ color: colors.text, marginBottom: 8 }}>
            {t('admin.adminPanel')}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
            {t('admin.welcomeMessage')}
          </Text>
        </Card.Content>
      </Card>

      <Divider style={styles.divider} />

      {adminSections.map((section, index) => (
        <List.Item
          key={index}
          title={section.title}
          description={section.description}
          left={(props) => <List.Icon {...props} icon={section.icon} color={colors.primary} />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate(section.screen)}
          style={[styles.listItem, { backgroundColor: colors.surface }]}
          titleStyle={{ color: colors.text }}
          descriptionStyle={{ color: colors.textSecondary }}
        />
      ))}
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
  divider: {
    marginVertical: 16,
  },
  listItem: {
    marginBottom: 8,
    borderRadius: 8,
    elevation: 1,
  },
});
