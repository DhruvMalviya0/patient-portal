const Booking = require('../models/Booking');
const LabTest = require('../models/LabTest');
const PDFDocument = require('pdfkit');
const { handleAsync } = require('../middleware/validation');

// Create a new booking
const createBooking = handleAsync(async (req, res) => {
  const {
    labTestId,
    scheduledDate,
    scheduledTime,
    specialInstructions,
    paymentMethod
  } = req.body;

  // Validate lab test exists and is available
  const labTest = await LabTest.findById(labTestId);
  if (!labTest) {
    return res.status(404).json({
      success: false,
      message: 'Lab test not found.'
    });
  }

  if (!labTest.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'This lab test is currently unavailable.'
    });
  }

  // Check if the scheduled date is in the future
  const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
  if (scheduledDateTime <= new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Scheduled date and time must be in the future.'
    });
  }

  // Check for existing booking at the same time
  const existingBooking = await Booking.findOne({
    scheduledDate: new Date(scheduledDate),
    scheduledTime,
    status: { $in: ['pending', 'confirmed'] }
  });

  if (existingBooking) {
    return res.status(400).json({
      success: false,
      message: 'This time slot is already booked. Please choose another time.'
    });
  }

  // Create booking
  const booking = new Booking({
    patient: req.patient._id,
    labTest: labTestId,
    scheduledDate: new Date(scheduledDate),
    scheduledTime,
    amount: labTest.price,
    paymentMethod: paymentMethod || 'credit-card',
    specialInstructions
  });

  await booking.save();

  // Populate lab test details
  await booking.populate('labTest', 'name code description price');

  res.status(201).json({
    success: true,
    message: 'Booking created successfully.',
    data: { booking }
  });
});

// Get patient's booking history
const getBookingHistory = handleAsync(async (req, res) => {
  const {
    status,
    page = 1,
    limit = 10,
    sortBy = 'bookingDate',
    sortOrder = 'desc'
  } = req.query;

  // Build filter
  const filter = { patient: req.patient._id };
  if (status) {
    filter.status = status;
  }

  // Build sort
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const bookings = await Booking.find(filter)
    .populate('labTest', 'name code description price category')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Booking.countDocuments(filter);

  res.json({
    success: true,
    data: {
      bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// Get booking by ID
const getBookingById = handleAsync(async (req, res) => {
  const { id } = req.params;

  const booking = await Booking.findOne({
    _id: id,
    patient: req.patient._id
  }).populate('labTest', 'name code description price category preparationInstructions');

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found.'
    });
  }

  res.json({
    success: true,
    data: { booking }
  });
});

// Cancel booking
const cancelBooking = handleAsync(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const booking = await Booking.findOne({
    _id: id,
    patient: req.patient._id
  });

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found.'
    });
  }

  if (!booking.canBeCancelled()) {
    return res.status(400).json({
      success: false,
      message: 'This booking cannot be cancelled.'
    });
  }

  booking.status = 'cancelled';
  booking.cancellationReason = reason;
  await booking.save();

  res.json({
    success: true,
    message: 'Booking cancelled successfully.',
    data: { booking }
  });
});

// Generate and download test report
const downloadReport = handleAsync(async (req, res) => {
  const { id } = req.params;

  const booking = await Booking.findOne({
    _id: id,
    patient: req.patient._id
  }).populate('labTest patient');

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found.'
    });
  }

  if (!booking.isResultsReady()) {
    return res.status(400).json({
      success: false,
      message: 'Test results are not ready yet.'
    });
  }

  // Create PDF document
  const doc = new PDFDocument();
  
  // Set response headers
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="test-report-${booking.bookingRef}.pdf"`);

  // Pipe PDF to response
  doc.pipe(res);

  // Add content to PDF
  doc.fontSize(20).text('LABORATORY TEST REPORT', { align: 'center' });
  doc.moveDown();
  
  doc.fontSize(12).text(`Report Date: ${new Date().toLocaleDateString()}`);
  doc.text(`Booking Reference: ${booking.bookingRef}`);
  doc.text(`Patient Name: ${booking.patient.firstName} ${booking.patient.lastName}`);
  doc.text(`Test Name: ${booking.labTest.name}`);
  doc.text(`Test Code: ${booking.labTest.code}`);
  doc.moveDown();

  doc.fontSize(14).text('Test Results:', { underline: true });
  doc.moveDown();

  // Add dummy test results
  const dummyResults = {
    'Blood Glucose': { value: '95 mg/dL', normal: '70-100 mg/dL', status: 'Normal' },
    'Cholesterol': { value: '180 mg/dL', normal: '<200 mg/dL', status: 'Normal' },
    'Hemoglobin': { value: '14.2 g/dL', normal: '12-16 g/dL', status: 'Normal' },
    'White Blood Cells': { value: '7.5 K/μL', normal: '4.5-11.0 K/μL', status: 'Normal' }
  };

  Object.entries(dummyResults).forEach(([test, result]) => {
    doc.text(`${test}: ${result.value} (Normal: ${result.normal}) - ${result.status}`);
  });

  doc.moveDown();
  doc.fontSize(12).text('Interpretation: All test results are within normal ranges.');
  doc.moveDown();
  doc.text('Recommendations: Continue with regular health monitoring.');

  // Finalize PDF
  doc.end();
});

// Get upcoming bookings
const getUpcomingBookings = handleAsync(async (req, res) => {
  const upcomingBookings = await Booking.find({
    patient: req.patient._id,
    scheduledDate: { $gte: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  })
    .populate('labTest', 'name code description')
    .sort({ scheduledDate: 1, scheduledTime: 1 })
    .limit(5);

  res.json({
    success: true,
    data: { bookings: upcomingBookings }
  });
});

module.exports = {
  createBooking,
  getBookingHistory,
  getBookingById,
  cancelBooking,
  downloadReport,
  getUpcomingBookings
}; 