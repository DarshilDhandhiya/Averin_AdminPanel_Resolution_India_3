const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const {
  generateId,
  apiResponse,
  parseFilters,
  parseSort,
  getCurrentTimestamp,
} = require('../utils/helpers');

// Collections that don't require userId filtering
const PUBLIC_COLLECTIONS = ['categories'];

// Collections that should be protected from direct access
const PROTECTED_COLLECTIONS = ['users'];

/**
 * Get documents from a collection
 * GET /api/collections/:name
 */
const getDocuments = async (req, res) => {
  try {
    const { name } = req.params;
    const { filters, sort, limit, offset } = req.query;
    const db = getDB();

    // Check if collection is protected
    if (PROTECTED_COLLECTIONS.includes(name)) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access to this collection is not allowed.' })
      );
    }

    // Build query
    let query = {};
   
    // if (name === "customers" ) {
    //    query = {
    //       $or: [
    //         { userId: req.user._id },
    //         { userId: { $exists: false } }
    //       ]
    //     };
    // }

    if (filters) {
      const parsedFilters = typeof filters === 'string' ? JSON.parse(filters) : filters;
      const baseQuery = parseFilters(parsedFilters);

      if (name === "customers" && baseQuery.userId) {
    const userIdValue = baseQuery.userId;
    delete baseQuery.userId;

    query = {
      $and: [
        baseQuery,
        {
          $or: [
            { userId: userIdValue },
            { userId: { $exists: false } }
          ]
        }
      ]
    };
  } else {
    query = baseQuery;
  }
    }


    // Add userId filter for non-public collections
    if (!PUBLIC_COLLECTIONS.includes(name) && req.user) {
       query.$or = [
        { userId: req.user._id },
        { userId: null }
      ];
    }

    // Build cursor
    let cursor = db.collection(name).find(query);

    // Apply sorting
    if (sort) {
      const sortObj = typeof sort === 'string' ? JSON.parse(sort) : sort;
      cursor = cursor.sort(parseSort(sortObj));
    } else {
      cursor = cursor.sort({ createdAt: -1 });
    }

    // Apply pagination
    if (offset) {
      cursor = cursor.skip(parseInt(offset, 10));
    }

    if (limit) {
      cursor = cursor.limit(parseInt(limit, 10));
    }

    if(name === "customers") {
      console.log("User:", req.user);
      console.log("filters:", filters);
      console.log("query:", query);
    }

    const data = await cursor.toArray();
    
    res.json(apiResponse(data));
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Insert a new document
 * POST /api/collections/:name
 */
const insertDocument = async (req, res) => {
  try {
    const { name } = req.params;
    const db = getDB();

    // Check if collection is protected
    if (PROTECTED_COLLECTIONS.includes(name)) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access to this collection is not allowed.' })
      );
    }

    const timestamp = getCurrentTimestamp();

    // Build document
    const doc = {
      ...req.body,
      _id: generateId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    if (name === "categories") {
      doc.slug = doc.name.toLowerCase().replace(/\s+/g, '-');
    }

    // Add userId for non-public collections
    if (!PUBLIC_COLLECTIONS.includes(name) && req.user) {
      doc.userId = req.user._id;
      doc.createdBy = req.user.username || req.user.email;
    }

    await db.collection(name).insertOne(doc);

    res.status(201).json(apiResponse(doc));
  } catch (error) {
    console.error('Insert document error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Update documents
 * PATCH /api/collections/:name
 */
const updateDocuments = async (req, res) => {
  try {
    const { name } = req.params;
    const { filters, updates } = req.body;
    const db = getDB();
    console.log("reqBody:",  req.body);
    // Check if collection is protected
    if (PROTECTED_COLLECTIONS.includes(name)) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access to this collection is not allowed.' })
      );
    }

    

    // Build query
    let query = parseFilters(filters);

    if (query._id) {
      query._id = new ObjectId(query._id);
    }
    // Add userId filter for non-public collections (security)
    if (!PUBLIC_COLLECTIONS.includes(name) && req.user) {
      query.userId = req.user._id;
    }

    // Build update

    console.log(updates);
    const updateDoc = {
      $set: {
        ...updates,
        updatedAt: getCurrentTimestamp(),
        updatedBy: req.user?.username || req.user?.email,
      },
    };

    const result = await db.collection(name).findOneAndUpdate(
      query,
      updateDoc,
      { returnDocument: 'after' }
    );

    res.json(apiResponse(result));
  } catch (error) {
    console.error('Update documents error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Delete documents
 * DELETE /api/collections/:name
 */
const deleteDocuments = async (req, res) => {
  try {
    const { name } = req.params;
    const { filters } = req.body;
    const db = getDB();

    // Check if collection is protected
    if (PROTECTED_COLLECTIONS.includes(name)) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access to this collection is not allowed.' })
      );
    }

    // Build query
    let query = parseFilters(filters);
    console.log("Delete Query:", query);
  // if (query._id) {
      query._id = new ObjectId(query._id)
      // query._id = query._id
    // }
    // Add userId filter for non-public collections (security)
    // if (!PUBLIC_COLLECTIONS.includes(name) && req.user) {
    //   query.userId = req.user._id;
    // }

    const result = await db.collection(name).deleteMany(query);

    res.json(apiResponse({ deleted: result.deletedCount }));
  } catch (error) {
    console.error('Delete documents error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Count documents in a collection
 * GET /api/collections/:name/count
 */
const countDocuments = async (req, res) => {
  try {
    const { name } = req.params;
    const { filters } = req.query;
    const db = getDB();

    // Check if collection is protected
    if (PROTECTED_COLLECTIONS.includes(name)) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access to this collection is not allowed.' })
      );
    }

    // Build query
    let query = {};

    if (filters) {
      const parsedFilters = typeof filters === 'string' ? JSON.parse(filters) : filters;
      query = parseFilters(parsedFilters);
    }

    // Add userId filter for non-public collections
    if (!PUBLIC_COLLECTIONS.includes(name) && req.user) {
      query.userId = req.user._id;
    }

    const count = await db.collection(name).countDocuments(query);

    res.json(apiResponse({ count }));
  } catch (error) {
    console.error('Count documents error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Aggregate documents
 * POST /api/collections/:name/aggregate
 */
const aggregateDocuments = async (req, res) => {
  try {
    const { name } = req.params;
    const { pipeline } = req.body;
    const db = getDB();

    // Check if collection is protected
    if (PROTECTED_COLLECTIONS.includes(name)) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access to this collection is not allowed.' })
      );
    }

    // Validate pipeline
    if (!Array.isArray(pipeline)) {
      return res.status(400).json(
        apiResponse(null, { message: 'Pipeline must be an array.' })
      );
    }

    // Whitelist allowed aggregation stages for security
    const allowedStages = [
      '$match',
      '$group',
      '$sort',
      '$limit',
      '$skip',
      '$project',
      '$count',
      '$unwind',
      '$lookup',
      '$addFields',
      '$set',
      '$replaceRoot',
    ];

    // Disallowed stages that could be dangerous
    const disallowedStages = [
      '$out',
      '$merge',
      '$collStats',
      '$indexStats',
      '$planCacheStats',
      '$listSessions',
      '$listLocalSessions',
      '$currentOp',
      '$listSearchIndexes',
    ];

    // Validate each stage in the pipeline
    for (const stage of pipeline) {
      const stageKeys = Object.keys(stage);

      for (const key of stageKeys) {
        if (disallowedStages.includes(key)) {
          return res.status(400).json(
            apiResponse(null, { message: `Stage ${key} is not allowed.` })
          );
        }
      }
    }

    // Add userId match at the beginning for security
    if (!PUBLIC_COLLECTIONS.includes(name) && req.user) {
      pipeline.unshift({ $match: { userId: req.user._id } });
    }

    // Limit results to prevent memory issues
    const hasLimit = pipeline.some((stage) => stage.$limit);
    if (!hasLimit) {
      pipeline.push({ $limit: 1000 });
    }

    const data = await db.collection(name).aggregate(pipeline).toArray();

    res.json(apiResponse(data));
  } catch (error) {
    console.error('Aggregate documents error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

const insertPriceListClient = async (req, res) => {
  try {
    const db = getDB();
    const timestamp = getCurrentTimestamp();
    const { name, phone, company,email } = req.body
    const doc = {
      name,
      phone,
      company,
      email,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const result = await db.collection('customers').insertOne(doc);
    res.json(apiResponse(result));
  }catch (err) {
    res.status(500).json({ message: err.message });
  }
}


const getCategories = async (req, res) => {
   const db = getDB();
  const categories = await db.collection('categories').find().toArray();
  res.json(categories);
};

const getProduct = async (req, res) => {
  try {
    const db = getDB();
    const product = await db.collection('products').findOne({ _id: new ObjectId(req.params.id) });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


module.exports = {
  getDocuments,
  insertDocument,
  updateDocuments,
  deleteDocuments,
  countDocuments,
  aggregateDocuments,
  getCategories,
  getProduct,
  insertPriceListClient
};
