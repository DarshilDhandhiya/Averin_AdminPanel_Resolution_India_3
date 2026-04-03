import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { mongoAuth, mongoApi } from '@/lib/mongodb';

interface User {
  _id: string;
  id: string; // Alias for backward compatibility
  email: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, username: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = mongoAuth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Check for existing session
    mongoAuth.getUser().then(({ data: { user: existingUser } }) => {
      setUser(existingUser);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await mongoAuth.signIn(email, password);
    
    if (error) {
      return { error };
    }

    // Check if user is active
    if (data?.user) {
      const userWithId = { ...data.user, id: data.user._id };
      
      const { data: roleData } = await mongoApi
        .from<{ _id: string; userId: string; isActive: boolean }>('user_roles')
        .eq('userId', data.user._id)
        .single();

      if (roleData && roleData.isActive === false) {
        // Sign out the user immediately
        await mongoAuth.signOut();
        return { error: { message: 'Your account has been deactivated. Please contact an administrator.' } };
      }

      setUser(userWithId);
    }
    
    return { error: null };
  };

  const signUp = async (email: string, password: string, username: string) => {
    const { error } = await mongoAuth.signUp(email, password, username);
    return { error };
  };

  const signOut = async () => {
    await mongoAuth.signOut();
    setUser(null);
    navigate('/auth');
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
