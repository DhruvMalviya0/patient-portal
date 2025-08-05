const mongoose = require('mongoose');
require('dotenv').config();
const LabTest = require('../models/LabTest');

const sampleLabTests = [
  {
    name: 'Complete Blood Count (CBC)',
    code: 'CBC001',
    category: 'blood-test',
    description: 'Comprehensive blood cell analysis including red blood cells, white blood cells, and platelets.',
    detailedDescription: 'A complete blood count (CBC) is a blood test that measures several components and features of your blood, including red blood cells, white blood cells, and platelets. This test is commonly used to evaluate overall health and detect a wide range of disorders.',
    price: 85.00,
    preparationInstructions: 'Fast for 8-12 hours before the test. Drink plenty of water.',
    fastingRequired: true,
    fastingDuration: 12,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: null,
      max: null,
      unit: 'Various'
    },
    tags: ['routine', 'blood', 'health-check']
  },
  {
    name: 'Comprehensive Metabolic Panel',
    code: 'CMP001',
    category: 'blood-test',
    description: 'Measures kidney function, liver function, and electrolyte balance.',
    detailedDescription: 'A comprehensive metabolic panel (CMP) is a blood test that measures 14 different substances in your blood. It provides important information about your body\'s chemical balance and metabolism.',
    price: 120.00,
    preparationInstructions: 'Fast for 8-12 hours before the test.',
    fastingRequired: true,
    fastingDuration: 12,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: null,
      max: null,
      unit: 'Various'
    },
    tags: ['metabolic', 'kidney', 'liver']
  },
  {
    name: 'Lipid Panel',
    code: 'LIPID001',
    category: 'blood-test',
    description: 'Measures cholesterol and triglyceride levels to assess heart disease risk.',
    detailedDescription: 'A lipid panel is a blood test that measures lipids—fats and fatty substances used as a source of energy by your body. Lipids include cholesterol, triglycerides, high-density lipoprotein (HDL), and low-density lipoprotein (LDL).',
    price: 95.00,
    preparationInstructions: 'Fast for 12-14 hours before the test. Avoid alcohol for 24 hours.',
    fastingRequired: true,
    fastingDuration: 14,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: null,
      max: null,
      unit: 'mg/dL'
    },
    tags: ['cholesterol', 'heart-health', 'cardiovascular']
  },
  {
    name: 'Hemoglobin A1c',
    code: 'HBA1C001',
    category: 'blood-test',
    description: 'Measures average blood sugar levels over the past 2-3 months.',
    detailedDescription: 'The hemoglobin A1c test tells you your average level of blood sugar over the past 2 to 3 months. It\'s also called HbA1c, glycated hemoglobin test, or glycohemoglobin.',
    price: 75.00,
    preparationInstructions: 'No fasting required. Can be done at any time of day.',
    fastingRequired: false,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: 4.0,
      max: 5.6,
      unit: '%'
    },
    tags: ['diabetes', 'blood-sugar', 'monitoring']
  },
  {
    name: 'Thyroid Stimulating Hormone (TSH)',
    code: 'TSH001',
    category: 'endocrine',
    description: 'Measures thyroid function and helps diagnose thyroid disorders.',
    detailedDescription: 'A thyroid stimulating hormone (TSH) test measures the amount of TSH in the blood. TSH is produced by the pituitary gland and stimulates the thyroid to produce thyroid hormones.',
    price: 65.00,
    preparationInstructions: 'No special preparation required.',
    fastingRequired: false,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: 0.4,
      max: 4.0,
      unit: 'mIU/L'
    },
    tags: ['thyroid', 'hormone', 'endocrine']
  },
  {
    name: 'Urinalysis',
    code: 'URINE001',
    category: 'urine-test',
    description: 'Comprehensive urine analysis to detect various health conditions.',
    detailedDescription: 'A urinalysis is a test of your urine. It\'s used to detect and manage a wide range of disorders, such as urinary tract infections, kidney disease and diabetes.',
    price: 45.00,
    preparationInstructions: 'Collect first morning urine sample in a clean container.',
    fastingRequired: false,
    turnaroundTime: 24,
    specimenType: 'urine',
    normalRange: {
      min: null,
      max: null,
      unit: 'Various'
    },
    tags: ['urine', 'kidney', 'infection']
  },
  {
    name: 'Vitamin D, 25-Hydroxy',
    code: 'VITD001',
    category: 'blood-test',
    description: 'Measures vitamin D levels to assess bone health and immune function.',
    detailedDescription: 'The 25-hydroxy vitamin D test is the most accurate way to measure how much vitamin D is in your body. Vitamin D helps your body absorb calcium and is important for bone health.',
    price: 85.00,
    preparationInstructions: 'No special preparation required.',
    fastingRequired: false,
    turnaroundTime: 48,
    specimenType: 'blood',
    normalRange: {
      min: 30,
      max: 100,
      unit: 'ng/mL'
    },
    tags: ['vitamin-d', 'bone-health', 'immune']
  },
  {
    name: 'C-Reactive Protein (CRP)',
    code: 'CRP001',
    category: 'blood-test',
    description: 'Measures inflammation levels in the body.',
    detailedDescription: 'C-reactive protein (CRP) is a substance produced by the liver in response to inflammation. A CRP test measures the amount of this protein in your blood.',
    price: 55.00,
    preparationInstructions: 'No special preparation required.',
    fastingRequired: false,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: 0,
      max: 3,
      unit: 'mg/L'
    },
    tags: ['inflammation', 'immune', 'marker']
  },
  {
    name: 'PSA Test',
    code: 'PSA001',
    category: 'blood-test',
    description: 'Prostate-specific antigen test for prostate health screening.',
    detailedDescription: 'A prostate-specific antigen (PSA) test measures the level of PSA in your blood. PSA is a protein produced by the prostate gland.',
    price: 75.00,
    preparationInstructions: 'Avoid ejaculation for 48 hours before the test.',
    fastingRequired: false,
    turnaroundTime: 24,
    specimenType: 'blood',
    normalRange: {
      min: 0,
      max: 4,
      unit: 'ng/mL'
    },
    tags: ['prostate', 'screening', 'men-health']
  },
  {
    name: 'Pap Smear',
    code: 'PAP001',
    category: 'other',
    description: 'Cervical cancer screening test for women.',
    detailedDescription: 'A Pap smear is a procedure to test for cervical cancer in women. It involves collecting cells from your cervix and examining them under a microscope.',
    price: 120.00,
    preparationInstructions: 'Avoid intercourse, douching, and vaginal medications for 48 hours before the test.',
    fastingRequired: false,
    turnaroundTime: 72,
    specimenType: 'swab',
    normalRange: {
      min: null,
      max: null,
      unit: 'N/A'
    },
    tags: ['cervical', 'screening', 'women-health']
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing lab tests
    await LabTest.deleteMany({});
    console.log('Cleared existing lab tests');

    // Insert sample lab tests
    const insertedTests = await LabTest.insertMany(sampleLabTests);
    console.log(`Inserted ${insertedTests.length} lab tests`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase(); 