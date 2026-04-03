import { useState, useEffect } from 'react';
import { mongoApi } from '@/lib/mongodb';
import { useAuth } from '@/contexts/AuthContext';

export type AppRole = 'admin' | 'user';

interface UserRoleState {
  role: AppRole | null;
  isAdmin: boolean;
  loading: boolean;
}

export const useUserRole = () => {
  const { user } = useAuth();
  const [state, setState] = useState<UserRoleState>({
    role: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) {
        setState({ role: null, isAdmin: false, loading: false });
        return;
      }

      try {
        const { data, error } = await mongoApi
          .from<{ _id: string; userId: string; role: AppRole }>('user_roles')
          .eq('userId', user._id)
          .single();

        if (error) {
          console.error('Error fetching user role:', error);
          setState({ role: 'user', isAdmin: false, loading: false });
          return;
        }

        const role = data?.role || 'user';
        setState({
          role,
          isAdmin: role === 'admin',
          loading: false,
        });
      } catch (error) {
        console.error('Error fetching user role:', error);
        setState({ role: 'user', isAdmin: false, loading: false });
      }
    };

    fetchUserRole();
  }, [user]);

  return state;
};

export const useCanAccess = (allowedRoles: AppRole[]) => {
  const { role, loading } = useUserRole();
  
  if (loading) return { canAccess: false, loading: true };
  if (!role) return { canAccess: false, loading: false };
  
  return { canAccess: allowedRoles.includes(role), loading: false };
};
