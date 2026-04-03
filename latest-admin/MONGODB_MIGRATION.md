# MongoDB Migration Guide

## What Was Created

### 1. MongoDB API Layer (`src/lib/mongodb/`)
- **`client.ts`** - MongoDB-compatible API client with localStorage fallback
- **`types.ts`** - TypeScript interfaces for all collections
- **`index.ts`** - Exports for easy importing

### 2. Updated Core Files
- **`src/contexts/AuthContext.tsx`** - Now uses `mongoAuth` instead of Supabase
- **`src/hooks/useUserRole.ts`** - Uses MongoDB API
- **`src/hooks/useUserProfiles.ts`** - Uses MongoDB API
- **`src/hooks/useNotifications.ts`** - Uses MongoDB API with polling

## Remaining Files to Update

Replace `supabase` imports with `mongoApi` in these files:

### Pages (High Priority)
- `src/pages/Dashboard.tsx`
- `src/pages/Customers.tsx`
- `src/pages/Products.tsx`
- `src/pages/Leads.tsx`
- `src/pages/Orders.tsx`
- `src/pages/Quotations.tsx`
- `src/pages/Suppliers.tsx`
- `src/pages/Categories.tsx`
- `src/pages/AdminSettings.tsx`
- `src/pages/PriceList.tsx`
- `src/pages/QuotationFiles.tsx`
- `src/pages/ProductsGroup.tsx`

### Components
- `src/components/LeadAssignmentDialog.tsx`
- `src/components/forms/LeadFormDialog.tsx`
- `src/components/forms/SupplierFormDialog.tsx`
- `src/components/forms/CustomerFormDialog.tsx`
- `src/components/forms/ProductFormDialogInline.tsx`

## How to Migrate Each File

### Step 1: Update imports
```typescript
// Before
import { supabase } from '@/integrations/supabase/client';

// After
import { mongoApi } from '@/lib/mongodb';
```

### Step 2: Update queries
```typescript
// Before (Supabase)
const { data, error } = await supabase
  .from('customers')
  .select('*')
  .eq('user_id', user.id);

// After (MongoDB)
const { data, error } = await mongoApi
  .from('customers')
  .eq('userId', user.id)
  .select('*');
```

### Step 3: Update auth calls
```typescript
// Before
const { data: { user } } = await supabase.auth.getUser();

// After
import { mongoAuth } from '@/lib/mongodb';
const { data: { user } } = await mongoAuth.getUser();
```

### Step 4: Update field names (snake_case → camelCase)
- `user_id` → `userId`
- `created_at` → `createdAt`
- `updated_at` → `updatedAt`
- `company_name` → `companyName`
- etc.

## Setting Up Your Backend

When you're ready to connect a real MongoDB backend:

1. Create a Node.js/Express server
2. Set `VITE_API_BASE_URL` in your `.env` file
3. Implement REST endpoints matching the client:
   - `POST /api/{collection}` - with `action: 'find'`
   - `POST /api/{collection}` - with `action: 'insertOne'`
   - `PUT /api/{collection}` - with `action: 'updateMany'`
   - `DELETE /api/{collection}` - with `action: 'deleteMany'`
   - `POST /api/auth/login`
   - `POST /api/auth/register`

## Current State

The app currently uses **localStorage** as a fallback database. Data will persist in the browser but won't sync across devices until you connect a real MongoDB backend.
