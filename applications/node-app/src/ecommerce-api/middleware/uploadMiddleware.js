const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

// In Docker this is /app/uploads, which docker-compose keeps on a named volume
const UPLOAD_ROOT = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
const PRODUCT_DIR = path.join(UPLOAD_ROOT, 'products');
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const BAD_TYPE = 'Please choose a JPG, PNG, WEBP or GIF photo.';

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => fs.mkdir(PRODUCT_DIR, { recursive: true }, (err) => cb(err, PRODUCT_DIR)),
    // Never use the client's file name: it could contain anything
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => (EXTENSIONS[file.mimetype] ? cb(null, true) : cb(new Error(BAD_TYPE))),
}).single('image');

// The browser's declared type can be faked, so check the first bytes of the file too
const looksLike = (mimetype, head) => {
  if (mimetype === 'image/jpeg') return head.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (mimetype === 'image/png') return head.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  if (mimetype === 'image/gif') return head.toString('ascii', 0, 4) === 'GIF8';
  return head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP';
};

const uploadProductImage = (req, res) => {
  upload(req, res, async (error) => {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'The photo must be smaller than 10 MB.' });
      if (error.message === BAD_TYPE || error instanceof multer.MulterError) return res.status(400).json({ message: BAD_TYPE });
      console.error(error);
      return res.status(500).json({ message: 'Could not save the photo' });
    }
    if (!req.file) return res.status(400).json({ message: BAD_TYPE });
    try {
      const head = Buffer.alloc(12);
      const handle = await fs.promises.open(req.file.path, 'r');
      await handle.read(head, 0, 12, 0);
      await handle.close();
      if (!looksLike(req.file.mimetype, head)) {
        await fs.promises.unlink(req.file.path);
        return res.status(400).json({ message: BAD_TYPE });
      }
      res.status(201).json({ imageUrl: `/uploads/products/${req.file.filename}` });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Could not save the photo' });
    }
  });
};

module.exports = { uploadProductImage, UPLOAD_ROOT };
