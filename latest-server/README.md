# Averin ERP Backend Server

Production-ready Node.js/Express backend server with MongoDB Atlas integration for the Averin ERP Admin Panel.

## 🚀 Features

- **MongoDB Atlas Integration** - Cloud-hosted database with automatic indexing
- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Admin and user roles
- **File Storage** - Local file upload support with multer
- **Rate Limiting** - Protection against API abuse
- **CORS Support** - Cross-origin resource sharing
- **Security Headers** - Helmet.js for secure HTTP headers
- **Compression** - Gzip compression for responses
- **Logging** - Morgan for request logging
- **Error Handling** - Centralized error handling middleware

## 📁 Project Structure

```
server/
├── config/
│   └── database.js       # MongoDB connection configuration
├── controllers/
│   ├── authController.js       # Authentication logic
│   ├── collectionController.js # CRUD operations for collections
│   └── storageController.js    # File upload/download logic
├── middlewares/
│   ├── auth.js           # JWT authentication middleware
│   ├── errorHandler.js   # Global error handling
│   └── validation.js     # Request validation
├── models/
│   ├── User.js           # User schema
│   ├── Profile.js        # Profile schema
│   ├── UserRole.js       # User role schema
│   ├── Customer.js       # Customer schema
│   ├── Category.js       # Category schema
│   ├── Product.js        # Product schema
│   ├── Supplier.js       # Supplier schema
│   ├── Lead.js           # Lead schema
│   ├── Quotation.js      # Quotation schema
│   ├── Order.js          # Order schema
│   └── ...               # Other models
├── routes/
│   ├── auth.js           # Auth routes
│   ├── collections.js    # Collection CRUD routes
│   ├── storage.js        # Storage routes
│   └── index.js          # Route exports
├── utils/
│   └── helpers.js        # Utility functions
├── uploads/              # Uploaded files directory
├── .env                  # Environment variables
├── .env.example          # Environment variables template
├── package.json          # Dependencies
└── server.js             # Main entry point
```

## 🛠️ Setup Instructions

### 1. Prerequisites

- Node.js 18.x or higher
- MongoDB Atlas account (or local MongoDB)

### 2. MongoDB Atlas Setup

1. **Create MongoDB Atlas Account**
   - Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for a free account

2. **Create a Cluster**
   - Click "Build a Database"
   - Choose the FREE tier (M0 Sandbox)
   - Select your preferred cloud provider and region
   - Click "Create Cluster"

3. **Create Database User**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Enter username and password
   - Set privileges to "Read and write to any database"
   - Click "Add User"

4. **Configure Network Access**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - For production, add specific IP addresses
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Select "Node.js" and version "4.1 or later"
   - Copy the connection string
   - Replace `<password>` with your database user's password

### 3. Server Installation

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install
```

### 4. Environment Configuration

Create a `.env` file in the server directory (or copy from `.env.example`):

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?appName=YourApp
DB_NAME=averin_erp

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Storage Configuration
STORAGE_URL=http://localhost:5000
MAX_FILE_SIZE=10485760
```

### 5. Start the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/signin` | Login user |
| GET | `/api/auth/user` | Get current user |
| POST | `/api/auth/signout` | Logout user |
| PUT | `/api/auth/password` | Update password |

### Collections (CRUD)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/collections/:name` | Get documents |
| POST | `/api/collections/:name` | Insert document |
| PATCH | `/api/collections/:name` | Update documents |
| DELETE | `/api/collections/:name` | Delete documents |
| GET | `/api/collections/:name/count` | Count documents |

### Storage

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/storage/:bucket/upload` | Upload file |
| DELETE | `/api/storage/:bucket` | Delete files |
| GET | `/api/storage/:bucket/public/*` | Get public URL |
| POST | `/api/storage/:bucket/signed-url` | Get signed URL |
| GET | `/api/storage/:bucket/list` | List files |

## 🗄️ Database Collections

| Collection | Description |
|------------|-------------|
| `users` | User accounts |
| `profiles` | User profiles |
| `user_roles` | User roles (admin/user) |
| `customers` | Customer records |
| `categories` | Product categories |
| `products` | Product catalog |
| `suppliers` | Supplier information |
| `supplier_contacts` | Supplier contact persons |
| `leads` | Sales leads |
| `lead_products` | Lead-product associations |
| `quotations` | Quotation documents |
| `orders` | Order records |
| `notifications` | User notifications |
| `price_lists` | Price list documents |
| `quotation_files` | Quotation attachments |
| `product_groups` | Product groupings |

## 🔐 Security

- **Password Hashing**: bcryptjs with 12 salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Rate Limiting**: 1000 requests per 15 minutes (50 for auth)
- **Helmet**: Secure HTTP headers
- **CORS**: Configurable cross-origin access
- **Input Sanitization**: Prevention of MongoDB injection

## 🔧 Development

```bash
# Run with nodemon for auto-reload
npm run dev

# Check logs
tail -f logs/app.log
```

## 📦 Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name averin-backend
   ```
3. Set up HTTPS with nginx or a reverse proxy
4. Configure proper CORS origins
5. Use environment variables for sensitive data

## 🐛 Troubleshooting

### Connection Issues
- Verify MongoDB Atlas IP whitelist includes your IP
- Check that the connection string password is correct
- Ensure the database user has proper permissions

### CORS Errors
- Add your frontend URL to allowed origins in `server.js`
- Check that credentials are being sent properly

### Authentication Issues
- Verify JWT_SECRET is consistent
- Check token expiration settings
- Ensure Authorization header format is correct

## 📄 License

ISC
