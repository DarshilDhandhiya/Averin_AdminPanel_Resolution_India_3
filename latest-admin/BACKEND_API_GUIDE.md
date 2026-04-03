# Backend API Guide for MongoDB Integration

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT (Frontend)                        │
│                        React App                             │
│                                                              │
│  ┌─────────────────┐    ┌─────────────────────────────────┐ │
│  │  src/lib/       │    │  Components/Pages               │ │
│  │  mongodb/       │    │  (Products, Leads, Orders, etc) │ │
│  │  client.ts      │───▶│                                 │ │
│  └─────────────────┘    └─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP Requests (fetch)
                              │ VITE_API_BASE_URL
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     SERVER (Backend)                         │
│               Node.js + Express + MongoDB                    │
│                                                              │
│  ┌─────────────────┐    ┌─────────────────────────────────┐ │
│  │  MongoDB        │◀───│  Express Routes                 │ │
│  │  Database       │    │  /api/collections/:name         │ │
│  └─────────────────┘    └─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## How It Works

### Frontend (This Project)

The `src/lib/mongodb/client.ts` provides:

1. **mongoApi** - Data operations (CRUD)
2. **mongoAuth** - Authentication (login, signup, logout)
3. **mongoStorage** - File uploads

When `VITE_API_BASE_URL` is **empty**: Uses localStorage (development mode)
When `VITE_API_BASE_URL` is **set**: Makes HTTP requests to your backend

### Backend (Your Server)

You need to create a Node.js/Express server with these endpoints.

---

## Required API Endpoints

### 1. Collections API (CRUD Operations)

#### GET /api/collections/:collectionName
Fetch documents from a collection with optional filters.

**Query Parameters:**
- `filters` - JSON string of filter conditions
- `sort` - JSON string: `{"field": "createdAt", "order": "desc"}`
- `limit` - Number of documents
- `offset` - Skip count for pagination

**Example Request:**
```
GET /api/collections/customers?filters={"userId":"123"}&sort={"field":"createdAt","order":"desc"}&limit=10
```

**Example Response:**
```json
{
  "data": [
    {
      "_id": "abc123",
      "name": "John Doe",
      "email": "john@example.com",
      "userId": "123",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "error": null
}
```

#### POST /api/collections/:collectionName
Insert a new document.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "userId": "123"
}
```

**Response:**
```json
{
  "data": {
    "_id": "generated_id",
    "name": "John Doe",
    "email": "john@example.com",
    "userId": "123",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  },
  "error": null
}
```

#### POST /api/collections/:collectionName/update
Update documents matching filters. (Changed from PATCH for IIS compatibility)

**Request Body:**
```json
{
  "filters": { "_id": "abc123" },
  "updates": { "name": "Jane Doe" }
}
```

**Response:**
```json
{
  "data": {
    "_id": "abc123",
    "name": "Jane Doe",
    "updatedAt": "2024-01-02T00:00:00Z"
  },
  "error": null
}
```

#### POST /api/collections/:collectionName/delete
Delete documents matching filters. (Changed from DELETE for IIS compatibility)

**Request Body:**
```json
{
  "filters": { "_id": "abc123" }
}
```

**Response:**
```json
{
  "data": { "deleted": 1 },
  "error": null
}
```

---

### 2. Authentication API

#### POST /api/auth/signup
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "johndoe"
}
```

**Response:**
```json
{
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "username": "johndoe"
    },
    "token": "jwt_token_here"
  },
  "error": null
}
```

#### POST /api/auth/signin
Login user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "username": "johndoe"
    },
    "token": "jwt_token_here"
  },
  "error": null
}
```

#### POST /api/auth/signout
Logout user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": { "success": true },
  "error": null
}
```

#### GET /api/auth/user
Get current user from token.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "username": "johndoe"
    }
  },
  "error": null
}
```

#### POST /api/auth/update-password
Update user password. (Changed from PUT for IIS compatibility)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

**Response:**
```json
{
  "data": { "success": true },
  "error": null
}
```

---

### 3. Storage API

#### POST /api/storage/:bucket/upload
Upload a file.

**Request:** `multipart/form-data`
- `file` - The file to upload
- `path` - Storage path for the file

**Response:**
```json
{
  "data": {
    "path": "bucket/filename.jpg"
  },
  "error": null
}
```

#### POST /api/storage/:bucket/delete
Delete files. (Changed from DELETE for IIS compatibility)

**Request Body:**
```json
{
  "paths": ["path/to/file1.jpg", "path/to/file2.jpg"]
}
```

**Response:**
```json
{
  "data": { "deleted": 2 },
  "error": null
}
```

#### GET /api/storage/:bucket/public/:path
Get public URL for a file.

#### POST /api/storage/:bucket/signed-url
Get signed URL for private file access.

**Request Body:**
```json
{
  "path": "path/to/file.jpg",
  "expiresIn": 3600
}
```

---

## Collections (Tables) Structure

Your MongoDB should have these collections:

| Collection | Description |
|------------|-------------|
| `users` | User accounts (email, passwordHash, username) |
| `user_roles` | User roles (userId, role: 'admin'/'user', isActive) |
| `profiles` | User profiles (userId, username, email) |
| `customers` | Customer records |
| `categories` | Product categories with filters |
| `products` | Product catalog |
| `suppliers` | Supplier information |
| `supplier_contacts` | Supplier contact persons |
| `leads` | Sales leads |
| `lead_products` | Products associated with leads |
| `quotations` | Quotation documents |
| `orders` | Order records |
| `notifications` | User notifications |
| `price_lists` | Price list documents |
| `quotation_files` | Quotation attachments |
| `product_groups` | Product groupings for bulk import |

---

## Example Backend Implementation (Node.js + Express)

### server/index.js

```javascript
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'your_database';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

let db;

MongoClient.connect(MONGODB_URI)
  .then(client => {
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
  })
  .catch(err => console.error('MongoDB connection error:', err));

// Auth Middleware
const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ data: null, error: { message: 'No token provided' } });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ data: null, error: { message: 'Invalid token' } });
  }
};

// ============ AUTH ROUTES ============

// Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, username } = req.body;
    
    // Check if user exists
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.json({ data: null, error: { message: 'User already exists' } });
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Create user
    const user = {
      _id: new ObjectId().toString(),
      email,
      username,
      passwordHash,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await db.collection('users').insertOne(user);
    
    // Create profile
    await db.collection('profiles').insertOne({
      _id: new ObjectId().toString(),
      userId: user._id,
      email,
      username,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    // Create user role (default: user)
    await db.collection('user_roles').insertOne({
      _id: new ObjectId().toString(),
      userId: user._id,
      role: 'user',
      isActive: true,
      createdAt: new Date().toISOString()
    });
    
    // Generate token
    const token = jwt.sign({ _id: user._id, email, username }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      data: {
        user: { _id: user._id, email, username },
        token
      },
      error: null
    });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

// Signin
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return res.json({ data: null, error: { message: 'Invalid credentials' } });
    }
    
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.json({ data: null, error: { message: 'Invalid credentials' } });
    }
    
    const token = jwt.sign(
      { _id: user._id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      data: {
        user: { _id: user._id, email: user.email, username: user.username },
        token
      },
      error: null
    });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

// Get current user
app.get('/api/auth/user', authMiddleware, async (req, res) => {
  res.json({ data: { user: req.user }, error: null });
});

// Signout
app.post('/api/auth/signout', (req, res) => {
  res.json({ data: { success: true }, error: null });
});

// ============ COLLECTION ROUTES ============

// GET - Fetch documents
app.get('/api/collections/:name', authMiddleware, async (req, res) => {
  try {
    const { name } = req.params;
    const { filters, sort, limit, offset } = req.query;
    
    let query = {};
    if (filters) {
      query = JSON.parse(filters);
    }
    
    let cursor = db.collection(name).find(query);
    
    if (sort) {
      const sortObj = JSON.parse(sort);
      cursor = cursor.sort({ [sortObj.field]: sortObj.order === 'desc' ? -1 : 1 });
    }
    
    if (offset) {
      cursor = cursor.skip(parseInt(offset));
    }
    
    if (limit) {
      cursor = cursor.limit(parseInt(limit));
    }
    
    const data = await cursor.toArray();
    res.json({ data, error: null });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

// POST - Insert document
app.post('/api/collections/:name', authMiddleware, async (req, res) => {
  try {
    const { name } = req.params;
    const doc = {
      ...req.body,
      _id: new ObjectId().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await db.collection(name).insertOne(doc);
    res.json({ data: doc, error: null });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

// POST - Update documents (changed from PATCH for IIS compatibility)
app.post('/api/collections/:name/update', authMiddleware, async (req, res) => {
  try {
    const { name } = req.params;
    const { filters, updates } = req.body;
    
    const updateDoc = {
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection(name).findOneAndUpdate(
      filters,
      { $set: updateDoc },
      { returnDocument: 'after' }
    );
    
    res.json({ data: result.value, error: null });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

// POST - Delete documents (changed from DELETE for IIS compatibility)
app.post('/api/collections/:name/delete', authMiddleware, async (req, res) => {
  try {
    const { name } = req.params;
    const { filters } = req.body;
    
    const result = await db.collection(name).deleteMany(filters);
    res.json({ data: { deleted: result.deletedCount }, error: null });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

// ============ STORAGE ROUTES ============

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

app.post('/api/storage/:bucket/upload', authMiddleware, upload.single('file'), (req, res) => {
  try {
    const path = `${req.params.bucket}/${req.file.filename}`;
    res.json({ data: { path }, error: null });
  } catch (err) {
    res.json({ data: null, error: { message: err.message } });
  }
});

app.get('/api/storage/:bucket/public/*', (req, res) => {
  const filePath = req.params[0];
  res.json({
    data: { publicUrl: `${process.env.STORAGE_URL || 'http://localhost:5000'}/uploads/${filePath}` },
    error: null
  });
});

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### server/package.json

```json
{
  "name": "mongodb-backend",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2",
    "mongodb": "^6.3.0",
    "multer": "^1.4.5-lts.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

### server/.env

```env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=your_database_name
JWT_SECRET=your-super-secret-jwt-key
PORT=5000
STORAGE_URL=http://localhost:5000
```

---

## Setup Instructions

### Backend Setup (Your Local System)

1. **Navigate to server folder:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file** with your MongoDB connection string

4. **Start MongoDB** (if local):
   ```bash
   mongod
   ```

5. **Start the server:**
   ```bash
   npm run dev
   ```

### Frontend Setup (This Project)

1. **Update .env file:**
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   VITE_STORAGE_URL=http://localhost:5000
   ```

2. **Restart the development server**

---

## Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    SIGNUP FLOW                               │
├─────────────────────────────────────────────────────────────┤
│  1. User fills signup form                                   │
│  2. Frontend calls mongoAuth.signUp(email, password, name)  │
│  3. Backend creates user in 'users' collection              │
│  4. Backend creates profile in 'profiles' collection        │
│  5. Backend creates role in 'user_roles' collection         │
│  6. Backend returns JWT token                                │
│  7. Frontend stores token in localStorage                    │
│  8. User is logged in                                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW                                │
├─────────────────────────────────────────────────────────────┤
│  1. User fills login form                                    │
│  2. Frontend calls mongoAuth.signIn(email, password)        │
│  3. Backend verifies credentials                             │
│  4. Backend checks if user isActive in user_roles           │
│  5. Backend returns JWT token + user data                    │
│  6. Frontend stores token in localStorage                    │
│  7. All API calls include Authorization header               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    AUTH STATE                                │
├─────────────────────────────────────────────────────────────┤
│  - Token stored in localStorage as 'auth_token'             │
│  - User data stored as 'auth_user'                          │
│  - mongoAuth.onAuthStateChange() listens for changes        │
│  - All requests include: Authorization: Bearer <token>      │
└─────────────────────────────────────────────────────────────┘
```

---

## Development Mode (No Backend)

When `VITE_API_BASE_URL` is empty, the app uses **localStorage** as a mock database. This allows you to:

- Develop and test the frontend without a backend
- All data is stored in the browser's localStorage
- Data persists until you clear browser storage

To switch to production mode, simply set:
```env
VITE_API_BASE_URL=http://localhost:5000
```

---

## Troubleshooting

### CORS Errors
Ensure your backend has CORS enabled:
```javascript
app.use(cors({
  origin: 'http://localhost:8080', // Your frontend URL
  credentials: true
}));
```

### Authentication Issues
- Check that JWT_SECRET is the same on all server instances
- Verify token is being sent in Authorization header
- Check token expiration

### Data Not Showing
- Verify the collection name matches exactly
- Check filters are correctly formatted
- Ensure userId field is being set on documents
