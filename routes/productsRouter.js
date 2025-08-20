const express = require('express');
const router = express.Router();
const Product = require('../models/product-model');
const multer = require('multer');
const path = require('path');

router.use(express.json());

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/images'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '';
    cb(null, 'product-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) return cb(null, true);
    cb(null, false);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Create product (admin only; minimal protection using cookie)
router.post('/', upload.single('picture'), async (req, res) => {
  try {
    if (!req.cookies || req.cookies.isAdmin !== true && req.cookies.isAdmin !== 'true') {
      return res.status(403).send('Forbidden');
    }
    const payload = {
      name: req.body.name,
      price: req.body.price ? Number(req.body.price) : 0,
      category: req.body.category || 'other',
      discount: req.body.discount ? Number(req.body.discount) : 0,
      description: req.body.description || '',
      bgcolor: req.body.bgcolor,
      panelcolor: req.body.panelcolor,
      textcolor: req.body.textcolor,
    };
    if (req.file) {
      payload.picture = '/images/' + req.file.filename;
    } else if (req.body && typeof req.body.pictureUrl === 'string') {
      const url = String(req.body.pictureUrl || '').trim();
      if (url.startsWith('http://') || url.startsWith('https://')) {
        payload.picture = url;
      }
    }
    const created = await Product.create(payload);
    const contentType = req.headers['content-type'] || '';
    const isForm = contentType.includes('multipart/form-data') || contentType.includes('application/x-www-form-urlencoded');
    if (isForm) {
      return res.redirect('/shop');
    }
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to create product');
  }
});

// List products (optionally by category)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};
    const products = await Product.find(query).lean();
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to list products');
  }
});

// Add review to a product (user)
router.post('/:id/reviews', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    const username = req.cookies.userFullname;
    if (!userId) return res.status(401).send('Login required');
    const { rating, comment } = req.body;
    const ratingNumber = Number(rating);
    if (!ratingNumber || ratingNumber < 1 || ratingNumber > 5) {
      return res.status(400).send('Invalid rating');
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send('Product not found');
    product.reviews.push({ userId, username, rating: ratingNumber, comment });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to add review');
  }
});

// Delete a product (API) - admin only
router.delete('/:id', async (req, res) => {
  try {
    if (!req.cookies || req.cookies.isAdmin !== true && req.cookies.isAdmin !== 'true') {
      return res.status(403).send('Forbidden');
    }
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).send('Product not found');
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to delete product');
  }
});

// Delete a product (HTML form) - admin only
router.post('/:id/delete', async (req, res) => {
  try {
    if (!req.cookies || req.cookies.isAdmin !== true && req.cookies.isAdmin !== 'true') {
      return res.status(403).send('Forbidden');
    }
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).send('Product not found');
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to delete product');
  }
});

module.exports = router;
