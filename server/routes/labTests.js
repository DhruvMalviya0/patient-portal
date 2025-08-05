const express = require('express');
const { optionalAuth } = require('../middleware/auth');
const {
  getAllTests,
  getTestById,
  getCategories,
  getPopularTests,
  searchTests
} = require('../controllers/labTestController');

const router = express.Router();

// Get all available lab tests (public route)
router.get('/', optionalAuth, getAllTests);

// Get test by ID (public route)
router.get('/:id', optionalAuth, getTestById);

// Get test categories (public route)
router.get('/categories/all', optionalAuth, getCategories);

// Get popular tests (public route)
router.get('/popular/list', optionalAuth, getPopularTests);

// Search tests (public route)
router.get('/search/query', optionalAuth, searchTests);

module.exports = router; 