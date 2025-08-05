const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Patient is required']
  },
  labTest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LabTest',
    required: [true, 'Lab test is required']
  },
  bookingDate: {
    type: Date,
    required: [true, 'Booking date is required'],
    default: Date.now
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required']
  },
  scheduledTime: {
    type: String,
    required: [true, 'Scheduled time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'in-progress',
      'completed',
      'cancelled',
      'rescheduled'
    ],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'debit-card', 'insurance', 'cash', 'other'],
    default: 'credit-card'
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Special instructions cannot exceed 500 characters']
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  testResults: {
    isAvailable: {
      type: Boolean,
      default: false
    },
    completedDate: Date,
    reportUrl: String,
    results: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    },
    interpretation: String,
    recommendations: String,
    isNormal: Boolean
  },
  cancellationReason: {
    type: String,
    maxlength: [500, 'Cancellation reason cannot exceed 500 characters']
  },
  rescheduledFrom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  reminderDate: Date
}, {
  timestamps: true
});

// Indexes for better query performance
bookingSchema.index({ patient: 1 });
bookingSchema.index({ labTest: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ scheduledDate: 1 });
bookingSchema.index({ bookingDate: 1 });
bookingSchema.index({ 'testResults.isAvailable': 1 });

// Virtual for booking reference number
bookingSchema.virtual('bookingRef').get(function() {
  return `BK${this._id.toString().slice(-8).toUpperCase()}`;
});

// Virtual for formatted amount
bookingSchema.virtual('formattedAmount').get(function() {
  return `$${this.amount.toFixed(2)}`;
});

// Virtual for formatted scheduled date
bookingSchema.virtual('formattedScheduledDate').get(function() {
  return this.scheduledDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const scheduledDateTime = new Date(this.scheduledDate);
  const hoursDifference = (scheduledDateTime - now) / (1000 * 60 * 60);
  
  return this.status === 'pending' || this.status === 'confirmed';
};

// Method to check if results are ready
bookingSchema.methods.isResultsReady = function() {
  return this.status === 'completed' && this.testResults.isAvailable;
};

// Ensure virtual fields are serialized
bookingSchema.set('toJSON', { virtuals: true });
bookingSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Booking', bookingSchema); 