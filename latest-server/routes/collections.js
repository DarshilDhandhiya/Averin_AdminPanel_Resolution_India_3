const express = require('express');
const router = express.Router();
const {
  getDocuments,
  insertDocument,
  updateDocuments,
  deleteDocuments,
  countDocuments,
  aggregateDocuments,
  getCategories,
  getProduct,
  insertPriceListClient
} = require('../controllers/collectionController');
const { authMiddleware, optionalAuth } = require('../middlewares/auth');
const {
  validateDocument,
  validateUpdate,
  validateDelete,
  sanitizeBody,
} = require('../middlewares/validation');

// All collection routes require authentication
router
  .route("/categories-client")
  .get(getCategories)

router
  .route("/price-list-client")
  .post(insertPriceListClient)

// router.route("/products").get(getProducts)


// GET - Fetch documents
router.get('/:name', getDocuments);

router.route("/products/:id")
  .get(getProduct)
// GET - Count documents
router.get('/:name/count', countDocuments);
router.use(authMiddleware);

// POST - Insert document
router.post('/:name', sanitizeBody, validateDocument, insertDocument);

// POST - Aggregate documents
router.post('/:name/aggregate', sanitizeBody, aggregateDocuments);

// POST - Update documents (changed from PATCH for IIS compatibility)
router.post('/:name/update', sanitizeBody, validateUpdate, updateDocuments);

// POST - Delete documents (changed from DELETE for IIS compatibility)
router.post('/:name/delete', sanitizeBody, validateDelete, deleteDocuments);



module.exports = router;
