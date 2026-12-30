const express = require('express');
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getProducts,
  getProductById,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const { uploadProductImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public: anyone can browse
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin only: middleware runs left to right, so protect (who are you?)
// must come BEFORE adminOnly (are you an admin?)
router.post('/upload', protect, adminOnly, uploadProductImage); // checked before the file is read
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;