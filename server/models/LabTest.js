const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Test name is required'],
    trim: true,
    maxlength: [100, 'Test name cannot exceed 100 characters']
  },
  code: {
    type: String,
    required: [true, 'Test code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Test category is required'],
    enum: [
      'blood-test',
      'urine-test', 
      'stool-test',
      'imaging',
      'cardiac',
      'respiratory',
      'endocrine',
      'immunology',
      'microbiology',
      'genetic',
      'other'
    ]
  },
  description: {
    type: String,
    required: [true, 'Test description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  detailedDescription: {
    type: String,
    maxlength: [2000, 'Detailed description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Test price is required'],
    min: [0, 'Price cannot be negative']
  },
  preparationInstructions: {
    type: String,
    maxlength: [1000, 'Preparation instructions cannot exceed 1000 characters']
  },
  fastingRequired: {
    type: Boolean,
    default: false
  },
  fastingDuration: {
    type: Number, // in hours
    min: [0, 'Fasting duration cannot be negative']
  },
  turnaroundTime: {
    type: Number, // in hours
    required: [true, 'Turnaround time is required'],
    min: [1, 'Turnaround time must be at least 1 hour']
  },
  specimenType: {
    type: String,
    required: [true, 'Specimen type is required'],
    enum: [
      'blood',
      'urine',
      'stool',
      'saliva',
      'tissue',
      'swab',
      'other'
    ]
  },
  normalRange: {
    min: Number,
    max: Number,
    unit: String
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  requiresSpecialHandling: {
    type: Boolean,
    default: false
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Special instructions cannot exceed 500 characters']
  },
  relatedTests: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LabTest'
  }],
  tags: [String],
  imageUrl: String
}, {
  timestamps: true
});

// Indexes for better query performance
labTestSchema.index({ category: 1 });
labTestSchema.index({ isAvailable: 1 });
labTestSchema.index({ price: 1 });
labTestSchema.index({ code: 1 });

// Virtual for formatted price
labTestSchema.virtual('formattedPrice').get(function() {
  return `$${this.price.toFixed(2)}`;
});

// Virtual for formatted turnaround time
labTestSchema.virtual('formattedTurnaroundTime').get(function() {
  if (this.turnaroundTime < 24) {
    return `${this.turnaroundTime} hours`;
  } else {
    const days = Math.ceil(this.turnaroundTime / 24);
    return `${days} day${days > 1 ? 's' : ''}`;
  }
});

// Ensure virtual fields are serialized
labTestSchema.set('toJSON', { virtuals: true });
labTestSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('LabTest', labTestSchema); 