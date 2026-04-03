const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const {
  uploadFile,
  deleteFiles,
  getPublicUrl,
  getSignedUrl,
  listFiles,
} = require('../controllers/storageController');
const { authMiddleware } = require('../middlewares/auth');

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, '..', 'uploads', 'temp');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  // Accept images, PDFs, and common document types
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('File type not allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // Default 10MB
  },
});

// All storage routes require authentication
router.use(authMiddleware);

router.post("/upload",  upload.array("images", 10), (req, res) => {
  console.log(req.headers["content-type"]);
  const images = req?.files.map((file) => `/uploads/temp/${file.filename}`);
  res.json({ images });
});
// Upload a file
router.post('/:bucket/upload', upload.single('file'), uploadFile);

// Delete files (changed from DELETE to POST for IIS compatibility)
router.post('/:bucket/delete', deleteFiles);

// Get public URL
router.get('/:bucket/public/*', getPublicUrl);

// Get signed URL
router.post('/:bucket/signed-url', getSignedUrl);

// List files
router.get('/:bucket/list', listFiles);



module.exports = router;
