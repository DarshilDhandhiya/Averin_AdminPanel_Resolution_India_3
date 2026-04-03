/**
 * MongoDB API Client
 * 
 * This is a placeholder client that uses localStorage for development.
 * Replace the API_BASE_URL with your actual MongoDB backend endpoint.
 * 
 * When you set up your Node.js/Express + MongoDB backend:
 * 1. Set VITE_API_BASE_URL in your .env file
 * 2. Implement the REST endpoints in your backend
 * 3. This client will automatically use your backend
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const USE_LOCAL_STORAGE = !API_BASE_URL;

// Helper to generate MongoDB-style ObjectIds
export const generateId = (): string => {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  const randomPart = Array.from({ length: 16 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  return timestamp + randomPart;
};

// Local storage helpers
const getCollection = <T>(collectionName: string): T[] => {
  const data = localStorage.getItem(`mongo_${collectionName}`);
  return data ? JSON.parse(data) : [];
};

const setCollection = <T>(collectionName: string, data: T[]): void => {
  localStorage.setItem(`mongo_${collectionName}`, JSON.stringify(data));
};

// Query builder types
interface QueryOptions {
  filter?: Record<string, unknown>;
  sort?: { field: string; order: 'asc' | 'desc' };
  limit?: number;
  skip?: number;
}

interface QueryResult<T> {
  data: T[] | null;
  error: Error | null;
  count?: number;
}

interface SingleResult<T> {
  data: T | null;
  error: Error | null;
}

// Collection class for MongoDB-style operations
class Collection<T extends { _id: string }> {
  private collectionName: string;
  private queryOptions: QueryOptions = {};

  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  // Filter methods
  eq(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [field]: value };
    return this;
  }

  neq(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__neq`]: value };
    return this;
  }

  gt(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__gt`]: value };
    return this;
  }

  gte(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__gte`]: value };
    return this;
  }

  lt(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__lt`]: value };
    return this;
  }

  lte(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__lte`]: value };
    return this;
  }

  ilike(field: string, pattern: string): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__ilike`]: pattern };
    return this;
  }

  contains(field: string, value: unknown): this {
    this.queryOptions.filter = { ...this.queryOptions.filter, [`${field}__contains`]: value };
    return this;
  }

  // Sorting
  order(field: string, options?: { ascending?: boolean }): this {
    this.queryOptions.sort = { 
      field, 
      order: options?.ascending === false ? 'desc' : 'asc' 
    };
    return this;
  }

  // Pagination
  limit(count: number): this {
    this.queryOptions.limit = count;
    return this;
  }

  range(start: number, end: number): this {
    this.queryOptions.skip = start;
    this.queryOptions.limit = end - start + 1;
    return this;
  }

  // Execute queries
  async select(_columns?: string): Promise<QueryResult<T>> {
    try {
      if (USE_LOCAL_STORAGE) {
        let items = getCollection<T>(this.collectionName);
        items = this.applyFilters(items);
        items = this.applySorting(items);
        items = this.applyPagination(items);
        this.resetOptions();
        return { data: items, error: null, count: items.length };
      }

      const queryParams = new URLSearchParams();
      if (this.queryOptions.filter) {
        queryParams.set('filters', JSON.stringify(this.queryOptions.filter));
      }
      if (this.queryOptions.sort) {
        queryParams.set('sort', JSON.stringify(this.queryOptions.sort));
      }
      if (this.queryOptions.limit) {
        queryParams.set('limit', String(this.queryOptions.limit));
      }
      if (this.queryOptions.skip) {
        queryParams.set('offset', String(this.queryOptions.skip));
      }

      const response = await fetch(`${API_BASE_URL}/api/collections/${this.collectionName}?${queryParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
          'Access-Control-Allow-Origin': '*',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      this.resetOptions();
      return { data: result.data, error: result.error };
    } catch (error) {
      this.resetOptions();
      return { data: null, error: error as Error };
    }
  }

  async single(): Promise<SingleResult<T>> {
    const result = await this.limit(1).select();
    return { 
      data: result.data?.[0] || null, 
      error: result.error 
    };
  }

  async maybeSingle(): Promise<SingleResult<T>> {
    const result = await this.limit(1).select();
    return { 
      data: result.data?.[0] || null, 
      error: null // Don't error if not found
    };
  }

  async insert(doc: Omit<T, '_id' | 'createdAt'>): Promise<SingleResult<T>> {
    try {
      const newDoc = {
        ...doc,
        _id: generateId(),
        createdAt: new Date().toISOString(),
      } as unknown as T;

      if (USE_LOCAL_STORAGE) {
        const items = getCollection<T>(this.collectionName);
        items.push(newDoc);
        setCollection(this.collectionName, items);
        return { data: newDoc, error: null };
      }

      const response = await fetch(`${API_BASE_URL}/api/collections/${this.collectionName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(doc),
      });

      if (!response.ok) throw new Error('Failed to insert document');
      const result = await response.json();
      return { data: result.data, error: result.error };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  async update(updates: Record<string, unknown>): Promise<QueryResult<T>> {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      if (USE_LOCAL_STORAGE) {
        let items = getCollection<T>(this.collectionName);
        const updatedItems: T[] = [];
        
        items = items.map(item => {
          if (this.matchesFilters(item)) {
            const updated = { ...item, ...updateData };
            updatedItems.push(updated);
            return updated;
          }
          return item;
        });
        
        setCollection(this.collectionName, items);
        this.resetOptions();
        return { data: updatedItems, error: null };
      }

      // Changed from PATCH to POST for IIS compatibility
      const response = await fetch(`${API_BASE_URL}/api/collections/${this.collectionName}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ 
          filters: this.queryOptions.filter,
          updates: updateData 
        }),
      });

      if (!response.ok) throw new Error('Failed to update documents');
      const result = await response.json();
      this.resetOptions();
      return { data: result.data ? [result.data] : [], error: result.error };
    } catch (error) {
      this.resetOptions();
      return { data: null, error: error as Error };
    }
  }

  async delete(): Promise<{ error: Error | null }> {
    try {
      if (USE_LOCAL_STORAGE) {
        let items = getCollection<T>(this.collectionName);
        items = items.filter(item => !this.matchesFilters(item));
        setCollection(this.collectionName, items);
        this.resetOptions();
        return { error: null };
      }

      // Changed from DELETE to POST for IIS compatibility
      const response = await fetch(`${API_BASE_URL}/api/collections/${this.collectionName}/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ 
          filters: this.queryOptions.filter 
        }),
      });

      if (!response.ok) throw new Error('Failed to delete documents');
      const result = await response.json();
      this.resetOptions();
      return { error: result.error };
    } catch (error) {
      this.resetOptions();
      return { error: error as Error };
    }
  }

  // Helper methods
  private applyFilters(items: T[]): T[] {
    if (!this.queryOptions.filter) return items;

    return items.filter(item => this.matchesFilters(item));
  }

  private matchesFilters(item: T): boolean {
    if (!this.queryOptions.filter) return true;

    for (const [key, value] of Object.entries(this.queryOptions.filter)) {
      const [field, operator] = key.split('__');
      const itemValue = (item as Record<string, unknown>)[field];

      switch (operator) {
        case 'neq':
          if (itemValue === value) return false;
          break;
        case 'gt':
          if (typeof itemValue !== 'number' || itemValue <= (value as number)) return false;
          break;
        case 'gte':
          if (typeof itemValue !== 'number' || itemValue < (value as number)) return false;
          break;
        case 'lt':
          if (typeof itemValue !== 'number' || itemValue >= (value as number)) return false;
          break;
        case 'lte':
          if (typeof itemValue !== 'number' || itemValue > (value as number)) return false;
          break;
        case 'ilike':
          if (typeof itemValue !== 'string' || 
              !itemValue.toLowerCase().includes((value as string).toLowerCase().replace(/%/g, ''))) {
            return false;
          }
          break;
        case 'contains':
          if (!Array.isArray(itemValue) || !itemValue.includes(value)) return false;
          break;
        default:
          if (itemValue !== value) return false;
      }
    }
    return true;
  }

  private applySorting(items: T[]): T[] {
    if (!this.queryOptions.sort) return items;

    const { field, order } = this.queryOptions.sort;
    return [...items].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[field];
      const bVal = (b as Record<string, unknown>)[field];
      
      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }

  private applyPagination(items: T[]): T[] {
    const skip = this.queryOptions.skip || 0;
    const limit = this.queryOptions.limit;
    
    if (limit) {
      return items.slice(skip, skip + limit);
    }
    return items.slice(skip);
  }

  private resetOptions(): void {
    this.queryOptions = {};
  }
}

// MongoDB API client
export const mongoApi = {
  from: <T extends { _id: string }>(collectionName: string): Collection<T> => {
    return new Collection<T>(collectionName);
  },
};

// Auth helpers
export const mongoAuth = {
  currentUser: null as { _id: string; email: string; username: string } | null,

  async getUser(): Promise<{ data: { user: typeof mongoAuth.currentUser } }> {
    const userData = localStorage.getItem('auth_user');
    if (userData) {
      this.currentUser = JSON.parse(userData);
    }
    return { data: { user: this.currentUser } };
  },

  async signIn(email: string, password: string): Promise<{ data: { user: typeof mongoAuth.currentUser } | null; error: Error | null }> {
    try {
      if (USE_LOCAL_STORAGE) {
        const users = getCollection<{ _id: string; email: string; username: string; password: string }>('users');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
          return { data: null, error: new Error('Invalid email or password') };
        }

        const { password: _, ...userWithoutPassword } = user;
        this.currentUser = userWithoutPassword;
        localStorage.setItem('auth_user', JSON.stringify(userWithoutPassword));
        localStorage.setItem('auth_token', generateId());
        return { data: { user: userWithoutPassword }, error: null };
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();
      
      if (result.error) {
        return { data: null, error: new Error(result.error.message || 'Login failed') };
      }

      const { user, token } = result.data;
      this.currentUser = user;
      localStorage.setItem('auth_user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
      return { data: { user }, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  async signUp(email: string, password: string, username: string): Promise<{ error: Error | null }> {
    try {
      if (USE_LOCAL_STORAGE) {
        const users = getCollection<{ _id: string; email: string; username: string; password: string }>('users');
        
        if (users.find(u => u.email === email)) {
          return { error: new Error('Email already exists') };
        }

        const newUser = {
          _id: generateId(),
          email,
          username,
          password,
          createdAt: new Date().toISOString(),
        };
        
        users.push(newUser);
        setCollection('users', users);

        // Create user role
        const roles = getCollection<{ _id: string; userId: string; role: string; isActive: boolean }>('user_roles');
        roles.push({
          _id: generateId(),
          userId: newUser._id,
          role: users.length === 1 ? 'admin' : 'user', // First user is admin
          isActive: true,
          createdAt: new Date().toISOString(),
        } as any);
        setCollection('user_roles', roles);

        // Create profile
        const profiles = getCollection<{ _id: string; userId: string; username: string; email: string }>('profiles');
        profiles.push({
          _id: generateId(),
          userId: newUser._id,
          username,
          email,
          createdAt: new Date().toISOString(),
        } as any);
        setCollection('profiles', profiles);

        return { error: null };
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username }),
      });

      const result = await response.json();
      
      if (result.error) {
        return { error: new Error(result.error.message || 'Registration failed') };
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  },

  async signOut(): Promise<void> {
    this.currentUser = null;
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
  },

  onAuthStateChange(callback: (event: string, session: { user: typeof mongoAuth.currentUser } | null) => void) {
    // Check initial auth state
    const userData = localStorage.getItem('auth_user');
    if (userData) {
      this.currentUser = JSON.parse(userData);
      callback('SIGNED_IN', { user: this.currentUser });
    } else {
      callback('SIGNED_OUT', null);
    }

    // Listen for storage changes (for multi-tab support)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_user') {
        if (e.newValue) {
          this.currentUser = JSON.parse(e.newValue);
          callback('SIGNED_IN', { user: this.currentUser });
        } else {
          this.currentUser = null;
          callback('SIGNED_OUT', null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            window.removeEventListener('storage', handleStorageChange);
          },
        },
      },
    };
  },
};

// Storage helpers (for file uploads - stores as base64 in localStorage for now)
export const mongoStorage = {
  async upload(bucket: string, path: string, file: File): Promise<{ data: { path: string } | null; error: Error | null }> {
    try {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const files = JSON.parse(localStorage.getItem(`storage_${bucket}`) || '{}');
          files[path] = {
            data: reader.result,
            type: file.type,
            name: file.name,
            size: file.size,
          };
          localStorage.setItem(`storage_${bucket}`, JSON.stringify(files));
          resolve({ data: { path }, error: null });
        };
        reader.onerror = () => {
          resolve({ data: null, error: new Error('Failed to read file') });
        };
        reader.readAsDataURL(file);
      });
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  async remove(bucket: string, paths: string[]): Promise<{ error: Error | null }> {
    try {
      const files = JSON.parse(localStorage.getItem(`storage_${bucket}`) || '{}');
      for (const path of paths) {
        delete files[path];
      }
      localStorage.setItem(`storage_${bucket}`, JSON.stringify(files));
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  },

  getPublicUrl(bucket: string, path: string): { data: { publicUrl: string } } {
    const files = JSON.parse(localStorage.getItem(`storage_${bucket}`) || '{}');
    const file = files[path];
    return { 
      data: { 
        publicUrl: file?.data || `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=`
      } 
    };
  },

  async createSignedUrl(bucket: string, path: string, _expiresIn: number): Promise<{ data: { signedUrl: string } | null; error: Error | null }> {
    const { data } = this.getPublicUrl(bucket, path);
    return { data: { signedUrl: data.publicUrl }, error: null };
  },
};

export default mongoApi;
