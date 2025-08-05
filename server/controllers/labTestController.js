const LabTest = require('../models/LabTest');
const { handleAsync } = require('../middleware/validation');

// Get all available lab tests
const getAllTests = handleAsync(async (req, res) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    sortBy = 'name',
    sortOrder = 'asc',
    page = 1,
    limit = 20
  } = req.query;

  // Build filter object
  const filter = { isAvailable: true };
  
  if (category) {
    filter.category = category;
  }
  
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const tests = await LabTest.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .populate('relatedTests', 'name code price');

  // Get total count for pagination
  const total = await LabTest.countDocuments(filter);

  res.json({
    success: true,
    data: {
      tests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// Get test by ID
const getTestById = handleAsync(async (req, res) => {
  const { id } = req.params;

  const test = await LabTest.findById(id)
    .populate('relatedTests', 'name code price description');

  if (!test) {
    return res.status(404).json({
      success: false,
      message: 'Lab test not found.'
    });
  }

  if (!test.isAvailable) {
    return res.status(404).json({
      success: false,
      message: 'This lab test is currently unavailable.'
    });
  }

  res.json({
    success: true,
    data: { test }
  });
});

// Get test categories
const getCategories = handleAsync(async (req, res) => {
  const categories = await LabTest.distinct('category', { isAvailable: true });
  
  const categoryStats = await Promise.all(
    categories.map(async (category) => {
      const count = await LabTest.countDocuments({ 
        category, 
        isAvailable: true 
      });
      return { category, count };
    })
  );

  res.json({
    success: true,
    data: { categories: categoryStats }
  });
});

// Get popular tests (most booked)
const getPopularTests = handleAsync(async (req, res) => {
  const { limit = 10 } = req.query;

  // This would typically involve aggregation with bookings
  // For now, we'll return tests with some basic criteria
  const popularTests = await LabTest.find({ 
    isAvailable: true 
  })
    .sort({ price: 1 }) // Sort by price as a simple popularity indicator
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: { tests: popularTests }
  });
});

// Search tests
const searchTests = handleAsync(async (req, res) => {
  const { q, limit = 10 } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: 'Search query is required.'
    });
  }

  const tests = await LabTest.find({
    isAvailable: true,
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { code: { $regex: q, $options: 'i' } },
      { tags: { $in: [new RegExp(q, 'i')] } }
    ]
  })
    .limit(parseInt(limit))
    .select('name code description price category');

  res.json({
    success: true,
    data: { tests }
  });
});

module.exports = {
  getAllTests,
  getTestById,
  getCategories,
  getPopularTests,
  searchTests
}; 