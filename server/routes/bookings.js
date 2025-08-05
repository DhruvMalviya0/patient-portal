const express = require('express');
const { body } = require('express-validator');
const { auth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const {
  createBooking,
  getBookingHistory,
  getBookingById,
  cancelBooking,
  downloadReport,
  getUpcomingBookings
} = require('../controllers/bookingController');

const router = express.Router();

// Create booking validation
const createBookingValidation = [
  body('labTestId')
    .isMongoId()
    .withMessage('Valid lab test ID is required'),
  body('scheduledDate')
    .isISO8601()
    .withMessage('Please provide a valid scheduled date'),
  body('scheduledTime')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide a valid time in HH:MM format'),
  body('paymentMethod')
    .optional()
    .isIn(['credit-card', 'debit-card', 'insurance', 'cash', 'other'])
    .withMessage('Invalid payment method'),
  body('specialInstructions')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Special instructions cannot exceed 500 characters')
];

// Cancel booking validation
const cancelBookingValidation = [
  body('reason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters')
];

// All routes require authentication
router.use(auth);

// Create a new booking
router.post('/', createBookingValidation, validateRequest, createBooking);

// Get booking history
router.get('/history', getBookingHistory);

// Get upcoming bookings
router.get('/upcoming', getUpcomingBookings);

// Get booking by ID
router.get('/:id', getBookingById);

// Cancel booking
router.put('/:id/cancel', cancelBookingValidation, validateRequest, cancelBooking);

// Download test report
router.get('/:id/report', downloadReport);

module.exports = router; 