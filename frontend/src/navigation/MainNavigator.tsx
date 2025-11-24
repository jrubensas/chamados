import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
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
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="TicketsList" component={TicketsScreen} options={{ title: 'Tickets' }} />
      <Stack.Screen name="TicketDetail" component={TicketDetailScreen} options={{ title: 'Ticket Details' }} />
      <Stack.Screen name="CreateTicket" component={CreateTicketScreen} options={{ title: 'Create Ticket' }} />
    </Stack.Navigator>
  );
}

function KnowledgeStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="KnowledgeList" component={KnowledgeScreen} options={{ title: 'Knowledge Base' }} />
      <Stack.Screen name="KnowledgeDetail" component={KnowledgeDetailScreen} options={{ title: 'Article' }} />
    </Stack.Navigator>
  );
}

function AdminStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="AdminMain" component={AdminScreen} options={{ title: 'Admin Panel' }} />
      <Stack.Screen name="Users" component={UsersScreen} options={{ title: 'Users' }} />
      <Stack.Screen name="CreateUser" component={CreateUserScreen} options={{ title: 'User' }} />
      <Stack.Screen name="Corporations" component={CorporationsScreen} options={{ title: 'Corporations' }} />
      <Stack.Screen name="Tags" component={TagsScreen} options={{ title: 'Tags' }} />
      <Stack.Screen name="CreateTag" component={CreateTagScreen} options={{ title: 'Tag' }} />
      <Stack.Screen name="EditTag" component={CreateTagScreen} options={{ title: 'Edit Tag' }} />
      <Stack.Screen name="Queues" component={QueuesScreen} options={{ title: 'Queues' }} />
      <Stack.Screen name="CreateQueue" component={CreateQueueScreen} options={{ title: 'Queue' }} />
      <Stack.Screen name="ProductCategories" component={ProductCategoriesScreen} options={{ title: 'Product Categories' }} />
      <Stack.Screen name="CreateProductCategory" component={CreateProductCategoryScreen} options={{ title: 'Product Category' }} />
      <Stack.Screen name="EditProductCategory" component={CreateProductCategoryScreen} options={{ title: 'Edit Product Category' }} />
      <Stack.Screen name="Products" component={ProductsScreen} options={{ title: 'Products' }} />
      <Stack.Screen name="CreateProduct" component={CreateProductScreen} options={{ title: 'Product' }} />
      <Stack.Screen name="EditProduct" component={CreateProductScreen} options={{ title: 'Edit Product' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} options={{ title: 'Profile' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About' }} />
      <Stack.Screen name="Admin" component={AdminStack} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

export default function MainNavigator() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  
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
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Tickets" component={TicketsStack} />
      <Tab.Screen name="Knowledge" component={KnowledgeStack} />
      {isAdmin && (
        <Tab.Screen 
          name="Admin" 
          component={AdminStack} 
          options={{ title: 'Admin' }}
        />
      )}
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
}

