import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  OTPVerification: { phone: string };
};

export type MainTabsParamList = {
  Home: undefined;
  Search: undefined;
  Post: undefined;
  Social: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabsParamList>;
  RequirementDetail: { id: string };
  ChatList: undefined;
  Chat: { chatId: string; otherUserName?: string };
  UserProfile: { id: string };
  EditProfile: undefined;
  CategoryPicker: { onPick: (categoryId: string, subcategory?: string) => void };
  SocialPostDetail: { id: string };
  CreateSocialPost: undefined;
};
