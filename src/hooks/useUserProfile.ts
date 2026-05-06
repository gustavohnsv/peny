import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_PROFILE_KEY = '@peny_user_profile';

export interface UserProfile {
  name: string;
  username: string;
  joinedAt: string;
  usageReason?: string;
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const storedProfile = await AsyncStorage.getItem(USER_PROFILE_KEY);

      if (storedProfile) {
        const parsedProfile = JSON.parse(storedProfile);
        const profileWithJoinDate = {
          ...parsedProfile,
          joinedAt: parsedProfile.joinedAt || new Date().toISOString(),
        };

        setProfile(profileWithJoinDate);

        if (!parsedProfile.joinedAt) {
          await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profileWithJoinDate));
        }
      }
    } catch (e) {
      console.error('Failed to load user profile', e);
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async (newProfile: Omit<UserProfile, 'joinedAt'>) => {
    try {
      const profileWithJoinDate = {
        ...newProfile,
        joinedAt: new Date().toISOString(),
      };

      setProfile(profileWithJoinDate);
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profileWithJoinDate));
      return true;
    } catch (e) {
      console.error('Failed to save user profile', e);
      return false;
    }
  };

  const clearProfile = async () => {
    try {
      setProfile(null);
      await AsyncStorage.removeItem(USER_PROFILE_KEY);
      return true;
    } catch (e) {
      console.error('Failed to clear user profile', e);
      return false;
    }
  };

  return {
    profile,
    loading,
    saveProfile,
    clearProfile,
  };
}
