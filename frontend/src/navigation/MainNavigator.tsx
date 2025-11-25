import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import TicketsScreen from '../screens/tickets/TicketsScreen';
import TicketDetailScreen from '../screens/tickets/TicketDetailScreen';
import CreateTicketScreen from '../screens/tickets/CreateTicketScreen';
import KnowledgeScreen from '../screens/knowledge/KnowledgeScreen';
import KnowledgeDetailScreen from '../screens/knowledge/KnowledgeDetailScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import AboutScreen from '../screens/profile/AboutScreen';
import AdminScreen from '../screens/admin/AdminScreen';
import UsersScreen from '../screens/admin/UsersScreen';
import CorporationsScreen from '../screens/admin/CorporationsScreen';
import TagsScreen from '../screens/admin/TagsScreen';
import QueuesScreen from '../screens/admin/QueuesScreen';
import CreateQueueScreen from '../screens/admin/CreateQueueScreen';
import ProductsScreen from '../screens/admin/ProductsScreen';
import CreateProductScreen from '../screens/admin/CreateProductScreen';
import CreateUserScreen from '../screens/admin/CreateUserScreen';
import CreateTagScreen from '../screens/admin/CreateTagScreen';
import ProductCategoriesScreen from '../screens/admin/ProductCategoriesScreen';
import CreateProductCategoryScreen from '../screens/admin/CreateProductCategoryScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TicketsStack() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="TicketsList" component={TicketsScreen} options={{ title: t('tickets.title') }} />
      <Stack.Screen name="TicketDetail" component={TicketDetailScreen} options={{ title: t('tickets.ticketDetails') }} />
      <Stack.Screen name="CreateTicket" component={CreateTicketScreen} options={{ title: t('tickets.create') }} />
    </Stack.Navigator>
  );
}

function KnowledgeStack() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="KnowledgeList" component={KnowledgeScreen} options={{ title: t('knowledge.title') }} />
      <Stack.Screen name="KnowledgeDetail" component={KnowledgeDetailScreen} options={{ title: t('tickets.article') }} />
    </Stack.Navigator>
  );
}

function AdminStack() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="AdminMain" component={AdminScreen} options={{ title: t('admin.adminPanel') }} />
      <Stack.Screen name="Users" component={UsersScreen} options={{ title: t('admin.users') }} />
      <Stack.Screen name="CreateUser" component={CreateUserScreen} options={{ title: t('admin.users') }} />
      <Stack.Screen name="Corporations" component={CorporationsScreen} options={{ title: t('admin.corporations') }} />
      <Stack.Screen name="Tags" component={TagsScreen} options={{ title: t('admin.tags') }} />
      <Stack.Screen name="CreateTag" component={CreateTagScreen} options={{ title: t('admin.tags') }} />
      <Stack.Screen name="EditTag" component={CreateTagScreen} options={{ title: t('admin.tags') }} />
      <Stack.Screen name="Queues" component={QueuesScreen} options={{ title: t('admin.queues') }} />
      <Stack.Screen name="CreateQueue" component={CreateQueueScreen} options={{ title: t('admin.queues') }} />
      <Stack.Screen name="ProductCategories" component={ProductCategoriesScreen} options={{ title: t('admin.productCategories') }} />
      <Stack.Screen name="CreateProductCategory" component={CreateProductCategoryScreen} options={{ title: t('admin.productCategory') }} />
      <Stack.Screen name="EditProductCategory" component={CreateProductCategoryScreen} options={{ title: t('admin.productCategory') }} />
      <Stack.Screen name="Products" component={ProductsScreen} options={{ title: t('admin.products') }} />
      <Stack.Screen name="CreateProduct" component={CreateProductScreen} options={{ title: t('admin.products') }} />
      <Stack.Screen name="EditProduct" component={CreateProductScreen} options={{ title: t('admin.products') }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} options={{ title: t('profile.settings') }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: t('profile.editProfile') }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: t('profile.settings') }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: t('profile.about') }} />
      <Stack.Screen name="Admin" component={AdminStack} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

export default function MainNavigator() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const { t } = useTranslation();
  
  // Check if user is admin - either system admin or corporation admin
  const isSystemAdmin = user?.is_superuser || user?.is_staff;
  const isCorpAdmin = user?.corporations?.some((corp: any) => corp.is_admin === true) || false;
  const isAdmin = isSystemAdmin || isCorpAdmin;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'Tickets') {
            iconName = focused ? 'ticket' : 'ticket-outline';
          } else if (route.name === 'Knowledge') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Admin') {
            iconName = focused ? 'shield-crown' : 'shield-crown-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'account' : 'account-outline';
          } else {
            iconName = 'help';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: -4,
          marginBottom: 4,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Tickets" 
        component={TicketsStack}
        options={{
          tabBarLabel: t('tickets.title'),
        }}
      />
      <Tab.Screen 
        name="Knowledge" 
        component={KnowledgeStack}
        options={{
          tabBarLabel: t('knowledge.title'),
        }}
      />
      {isAdmin && (
        <Tab.Screen 
          name="Admin" 
          component={AdminStack}
          options={{
            tabBarLabel: t('admin.adminPanel'),
            title: t('admin.adminPanel'),
          }}
        />
      )}
      <Tab.Screen 
        name="Profile" 
        component={ProfileStack}
        options={{
          tabBarLabel: t('profile.settings'),
        }}
      />
    </Tab.Navigator>
  );
}

