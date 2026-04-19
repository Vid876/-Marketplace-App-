import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../context/AuthContext';
import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabsParamList,
} from './types';
import { colors, shadow } from '../theme/theme';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import OTPVerificationScreen from '../screens/OTPVerificationScreen';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import CreateRequirementScreen from '../screens/CreateRequirementScreen';
import SocialFeedScreen from '../screens/SocialFeedScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RequirementDetailScreen from '../screens/RequirementDetailScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import CategoryPickerScreen from '../screens/CategoryPickerScreen';
import SocialPostDetailScreen from '../screens/SocialPostDetailScreen';
import CreateSocialPostScreen from '../screens/CreateSocialPostScreen';

const RootStack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<MainTabsParamList>();

const tabIcons: Record<
  keyof MainTabsParamList,
  { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }
> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Search: { active: 'search', inactive: 'search-outline' },
  Post: { active: 'add-circle', inactive: 'add-circle-outline' },
  Social: { active: 'heart', inactive: 'heart-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

function PostTabIcon({ focused }: { focused: boolean }): JSX.Element {
  return (
    <View style={styles.postIcon}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Ionicons name={focused ? 'add' : 'add-outline'} size={26} color="#fff" />
    </View>
  );
}

function AuthNavigator(): JSX.Element {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="OTPVerification" component={OTPVerificationScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabs(): JSX.Element {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
        tabBarStyle: [styles.tabBar, shadow.lg],
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Post') return <PostTabIcon focused={focused} />;
          const name = tabIcons[route.name][focused ? 'active' : 'inactive'];
          return <Ionicons name={name} size={size ?? 22} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: 'Nearby' }} />
      <Tabs.Screen name="Search" component={SearchScreen} />
      <Tabs.Screen name="Post" component={CreateRequirementScreen} options={{ title: 'Post' }} />
      <Tabs.Screen name="Social" component={SocialFeedScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

const stackHeaderOpts = {
  headerStyle: {
    backgroundColor: colors.surface,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderMuted,
  } as const,
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '700' as const },
  cardStyle: { backgroundColor: colors.bg },
};

export default function RootNavigator(): JSX.Element {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <RootStack.Navigator screenOptions={stackHeaderOpts}>
      {user ? (
        <>
          <RootStack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="RequirementDetail"
            component={RequirementDetailScreen}
            options={{ title: 'Requirement' }}
          />
          <RootStack.Screen name="ChatList" component={ChatListScreen} options={{ title: 'Chats' }} />
          <RootStack.Screen name="Chat" component={ChatScreen} />
          <RootStack.Screen name="UserProfile" component={UserProfileScreen} options={{ title: 'Profile' }} />
          <RootStack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
          <RootStack.Screen name="CategoryPicker" component={CategoryPickerScreen} options={{ title: 'Pick a Category' }} />
          <RootStack.Screen name="SocialPostDetail" component={SocialPostDetailScreen} options={{ title: 'Post' }} />
          <RootStack.Screen name="CreateSocialPost" component={CreateSocialPostScreen} options={{ title: 'New Post' }} />
        </>
      ) : (
        <RootStack.Screen
          name="Auth"
          component={AuthNavigator}
          options={{ headerShown: false }}
        />
      )}
    </RootStack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    height: 68,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    paddingTop: 8,
    paddingBottom: 8,
  },
  postIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginTop: -14,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
