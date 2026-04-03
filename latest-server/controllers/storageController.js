const path = require('path');
const fs = require('fs');
const { apiResponse, generateId } = require('../utils/helpers');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Upload a file
 * POST /api/storage/:bucket/upload
 */
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(
        apiResponse(null, { message: 'No file uploaded.' })
      );
    }

    const { bucket } = req.params;
    const { path: customPath } = req.body;

    // Create bucket directory if it doesn't exist
    const bucketDir = path.join(uploadsDir, bucket);
    if (!fs.existsSync(bucketDir)) {
      fs.mkdirSync(bucketDir, { recursive: true });
    }

    // Generate unique filename
    const ext = path.extname(req.file.originalname);
    const filename = customPath || `${generateId()}${ext}`;
    const filePath = path.join(bucket, filename);

    // Move file to bucket directory
    const destPath = path.join(uploadsDir, filePath);
    fs.renameSync(req.file.path, destPath);

    res.json(apiResponse({ path: filePath }));
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Delete files
 * DELETE /api/storage/:bucket
 */
const deleteFiles = async (req, res) => {
  try {
    const { paths } = req.body;

    if (!paths || !Array.isArray(paths)) {
      return res.status(400).json(
        apiResponse(null, { message: 'Paths array is required.' })
      );
    }

    let deleted = 0;

    for (const filePath of paths) {
      const fullPath = path.join(uploadsDir, filePath);

      // Prevent directory traversal
      if (!fullPath.startsWith(uploadsDir)) {
        continue;
      }

      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        deleted++;
      }
    }

    res.json(apiResponse({ deleted }));
  } catch (error) {
    console.error('Delete files error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Get public URL for a file
 * GET /api/storage/:bucket/public/*
 */
const getPublicUrl = async (req, res) => {
  try {
    const { bucket } = req.params;
    const filePath = req.params[0];

    const storageUrl = process.env.STORAGE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const publicUrl = `${storageUrl}/uploads/${bucket}/${filePath}`;

    res.json(apiResponse({ publicUrl }));
  } catch (error) {
    console.error('Get public URL error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Get signed URL for a file (for private access)
 * POST /api/storage/:bucket/signed-url
 */
const getSignedUrl = async (req, res) => {
  try {
    const { bucket } = req.params;
    const { path: filePath, expiresIn } = req.body;

    if (!filePath) {
      return res.status(400).json(
        apiResponse(null, { message: 'Path is required.' })
      );
    }

    // For simplicity, we return the public URL
    // In production, you might want to implement proper signed URLs
    const storageUrl = process.env.STORAGE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const signedUrl = `${storageUrl}/uploads/${bucket}/${filePath}`;

    res.json(apiResponse({ signedUrl }));
  } catch (error) {
    console.error('Get signed URL error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * List files in a bucket
 * GET /api/storage/:bucket/list
 */
const listFiles = async (req, res) => {
  try {
    const { bucket } = req.params;
    const { prefix } = req.query;

    const bucketDir = path.join(uploadsDir, bucket);

    if (!fs.existsSync(bucketDir)) {
      return res.json(apiResponse({ files: [] }));
    }

    const readDirRecursive = (dir, baseDir = '') => {
      const files = [];
      const items = fs.readdirSync(dir);

      for (const item of items) {
        const fullPath = path.join(dir, item);
        const relativePath = path.join(baseDir, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          files.push(...readDirRecursive(fullPath, relativePath));
        } else {
          if (!prefix || relativePath.startsWith(prefix)) {
            files.push({
              name: item,
              path: relativePath,
              size: stat.size,
              lastModified: stat.mtime.toISOString(),
            });
          }
        }
      }

      return files;
    };

    const files = readDirRecursive(bucketDir);

    res.json(apiResponse({ files }));
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

module.exports = {
  uploadFile,
  deleteFiles,
  getPublicUrl,
  getSignedUrl,
  listFiles,
};
