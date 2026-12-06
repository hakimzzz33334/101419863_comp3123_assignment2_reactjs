
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs/promises');

const directory = path.resolve(__dirname, '../../uploads');

const extensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 7,
    fieldSize: 4096,
    parts: 9
  },
  fileFilter(req, file, callback) {
    if (!extensions[file.mimetype]) {
      return callback(new Error('Unsupported image format'));
    }

    callback(null, true);
  }
}).single('profile_picture');

function validImage(file) {
  const buffer = file.buffer;

  switch (file.mimetype) {
    case 'image/jpeg':
      return buffer.length >= 3 &&
        buffer.subarray(0, 3).toString('hex') === 'ffd8ff';

    case 'image/png':
      return buffer.length >= 8 &&
        buffer.subarray(0, 8).toString('hex') ===
        '89504e470d0a1a0a';

    case 'image/webp':
      return buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP';

    default:
      return false;
  }
}

function receiveImage(req, res, next) {
  uploader(req, res, (error) => {
    if (error) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be smaller than 2 MB'
        : 'Invalid upload. Select a JPEG, PNG or WebP image.';

      return res.status(400).json({
        success: false,
        message
      });
    }

    if (req.file && !validImage(req.file)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image content'
      });
    }

    next();
  });
}

async function storeImage(file) {
  if (!file) return '';

  await fs.mkdir(directory, { recursive: true });

  const filename = `${crypto.randomBytes(20).toString('hex')}.${extensions[file.mimetype]}`;

  await fs.writeFile(
    path.join(directory, filename),
    file.buffer,
    { flag: 'wx' }
  );

  return `/uploads/${filename}`;
}

async function discardImage(imagePath) {
  if (
    typeof imagePath !== 'string' ||
    !/^\/uploads\/[a-f0-9]{40}\.(jpg|png|webp)$/.test(imagePath)
  ) {
    return;
  }

  try {
    await fs.unlink(
      path.join(directory, path.basename(imagePath))
    );
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('Image cleanup failed:', error.code);
    }
  }
}

module.exports = {
  receiveImage,
  storeImage,
  discardImage
};
