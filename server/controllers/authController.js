const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const { handleAsync } = require('../middleware/validation');

// Generate JWT token
const generateToken = (patientId) => {
  return jwt.sign(
    { patientId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// Register new patient
const register = handleAsync(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    phoneNumber,
    dateOfBirth,
    gender,
    address,
    emergencyContact,
    medicalHistory
  } = req.body;

  // Check if patient already exists
  const existingPatient = await Patient.findOne({ email });
  if (existingPatient) {
    return res.status(400).json({
      success: false,
      message: 'Patient with this email already exists.'
    });
  }

  // Create new patient
  const patient = new Patient({
    firstName,
    lastName,
    email,
    password,
    phoneNumber,
    dateOfBirth,
    gender,
    address,
    emergencyContact,
    medicalHistory
  });

  await patient.save();

  // Generate token
  const token = generateToken(patient._id);

  // Update last login
  patient.lastLogin = new Date();
  await patient.save();

  res.status(201).json({
    success: true,
    message: 'Patient registered successfully.',
    data: {
      patient: patient.getPublicProfile(),
      token
    }
  });
});

// Login patient
const login = handleAsync(async (req, res) => {
  const { email, password } = req.body;

  // Find patient by email
  const patient = await Patient.findOne({ email });
  if (!patient) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }

  // Check if account is active
  if (!patient.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Account is deactivated. Please contact support.'
    });
  }

  // Verify password
  const isPasswordValid = await patient.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }

  // Generate token
  const token = generateToken(patient._id);

  // Update last login
  patient.lastLogin = new Date();
  await patient.save();

  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      patient: patient.getPublicProfile(),
      token
    }
  });
});

// Get current patient profile
const getProfile = handleAsync(async (req, res) => {
  res.json({
    success: true,
    data: {
      patient: req.patient.getPublicProfile()
    }
  });
});

// Update patient profile
const updateProfile = handleAsync(async (req, res) => {
  const {
    firstName,
    lastName,
    phoneNumber,
    address,
    emergencyContact,
    medicalHistory
  } = req.body;

  const patient = await Patient.findById(req.patient._id);

  // Update allowed fields
  if (firstName) patient.firstName = firstName;
  if (lastName) patient.lastName = lastName;
  if (phoneNumber) patient.phoneNumber = phoneNumber;
  if (address) patient.address = address;
  if (emergencyContact) patient.emergencyContact = emergencyContact;
  if (medicalHistory) patient.medicalHistory = medicalHistory;

  await patient.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: {
      patient: patient.getPublicProfile()
    }
  });
});

// Change password
const changePassword = handleAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const patient = await Patient.findById(req.patient._id);

  // Verify current password
  const isCurrentPasswordValid = await patient.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    return res.status(400).json({
      success: false,
      message: 'Current password is incorrect.'
    });
  }

  // Update password
  patient.password = newPassword;
  await patient.save();

  res.json({
    success: true,
    message: 'Password changed successfully.'
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
}; 