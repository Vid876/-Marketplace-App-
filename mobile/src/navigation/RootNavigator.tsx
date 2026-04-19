import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';
import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabsParamList,
} from './types';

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
    <Tabs.Navigator screenOptions={{ headerShown: true }}>
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: 'Nearby' }} />
      <Tabs.Screen name="Search" component={SearchScreen} />
      <Tabs.Screen name="Post" component={CreateRequirementScreen} options={{ title: 'Post' }} />
      <Tabs.Screen name="Social" component={SocialFeedScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function RootNavigator(): JSX.Element {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return (
    <RootStack.Navigator>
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
          <RootStack.Screen name="EditProfile" component={EditProfileScreen} />
          <RootStack.Screen name="CategoryPicker" component={CategoryPickerScreen} />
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
