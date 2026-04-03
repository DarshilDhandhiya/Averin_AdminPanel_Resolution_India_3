const { MongoClient } = require('mongodb');

let db = null;
let client = null;

const connectDB = async (retries = 3) => {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || 'averin_erp';

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`Attempting to connect to MongoDB (attempt ${attempt}/${retries})...`);

      client = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        retryWrites: true,
        w: 'majority',
      });

      await client.connect();
      db = client.db(dbName);

      // Verify connection
      await db.command({ ping: 1 });
      console.log(`✅ Connected to MongoDB Atlas - Database: ${dbName}`);

      // Create indexes for better performance
      await createIndexes(db);

      return db;
    } catch (error) {
      console.error(`❌ MongoDB connection attempt ${attempt} failed:`, error.message);

      if (attempt === retries) {
        console.error('\n╔══════════════════════════════════════════════════════════════════╗');
        console.error('║                    MongoDB Connection Failed                       ║');
        console.error('╠══════════════════════════════════════════════════════════════════╣');
        console.error('║  Please check the following:                                       ║');
        console.error('║  1. Your MONGODB_URI in .env is correct                           ║');
        console.error('║  2. Your IP is whitelisted in MongoDB Atlas Network Access        ║');
        console.error('║  3. Database user credentials are correct                          ║');
        console.error('║  4. Your internet connection is working                            ║');
        console.error('╚══════════════════════════════════════════════════════════════════╝\n');
        process.exit(1);
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};

const createIndexes = async (database) => {
  try {
    // Users collection indexes
    await database.collection('users').createIndex({ email: 1 }, { unique: true });

    // Profiles collection indexes
    await database.collection('profiles').createIndex({ userId: 1 }, { unique: true });
    await database.collection('profiles').createIndex({ email: 1 });

    // User roles collection indexes
    await database.collection('user_roles').createIndex({ userId: 1 });

    // Customers collection indexes
    await database.collection('customers').createIndex({ userId: 1 });
    await database.collection('customers').createIndex({ email: 1 });
    await database.collection('customers').createIndex({ phone: 1 });

    // Products collection indexes
    await database.collection('products').createIndex({ userId: 1 });
    await database.collection('products').createIndex({ category: 1 });
    await database.collection('products').createIndex({ name: 'text' });

    // Categories collection indexes
    await database.collection('categories').createIndex({ name: 1 }, { unique: true });

    // Suppliers collection indexes
    await database.collection('suppliers').createIndex({ userId: 1 });

    // Leads collection indexes
    await database.collection('leads').createIndex({ userId: 1 });
    await database.collection('leads').createIndex({ userId: 1, leadId: 1 }, { unique: true });
    await database.collection('leads').createIndex({ status: 1 });

    // Quotations collection indexes
    await database.collection('quotations').createIndex({ userId: 1 });
    await database.collection('quotations').createIndex({ quotationNo: 1 }, { unique: true });

    // Orders collection indexes
    await database.collection('orders').createIndex({ userId: 1 });
    await database.collection('orders').createIndex({ orderNo: 1 }, { unique: true });

    // Notifications collection indexes
    await database.collection('notifications').createIndex({ userId: 1 });
    await database.collection('notifications').createIndex({ read: 1 });

    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.warn('⚠️ Index creation warning:', error.message);
  }
};

const getDB = () => {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB first.');
  }
  return db;
};

const closeDB = async () => {
  if (client) {
    await client.close();
    console.log('MongoDB connection closed');
  }
};

module.exports = { connectDB, getDB, closeDB };
