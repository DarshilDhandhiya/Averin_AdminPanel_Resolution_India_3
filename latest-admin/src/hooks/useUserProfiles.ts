import { useState, useEffect } from 'react';
import { mongoApi } from '@/lib/mongodb';

export interface UserProfile {
  _id: string;
  userId: string;
  username: string;
  email: string;
}

export const useUserProfiles = () => {
  const [profiles, setProfiles] = useState<Record<string, UserProfile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const { data, error } = await mongoApi
        .from<UserProfile>('profiles')
        .select('*');

      if (error) throw error;

      const profileMap: Record<string, UserProfile> = {};
      data?.forEach(profile => {
        profileMap[profile.userId] = profile;
      });
      setProfiles(profileMap);
    } catch (error) {
      console.error('Error loading profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserName = (userId: string | null | undefined): string => {
    if (!userId) return '-';
    return profiles[userId]?.username || 'Unknown';
  };

  return { profiles, loading, getUserName };
};
