const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Admin = require('../models/Admin');

// Helper to sign JWT token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// @desc    Register a new User
// @route   POST /api/auth/user/signup
// @access  Public
const userSignup = async (req, res) => {
  const { name, email, phone, password, addresses, location } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { phone }] });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email or phone number already exists'
      });
    }

    // Create user
    const user = new User({
      name,
      email,
      phone,
      password,
      addresses: addresses || [],
      location: location || { type: 'Point', coordinates: [0, 0] }
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, 'user');

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'user'
      }
    });
  } catch (error) {
    console.error('User signup error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during user signup' });
  }
};

// @desc    Authenticate User & get token
// @route   POST /api/auth/user/login
// @access  Public
const userLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user and explicitly select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Your account has been blocked by administrators' });
    }

    // Generate token
    const token = generateToken(user._id, 'user');

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'user'
      }
    });
  } catch (error) {
    console.error('User login error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during user login' });
  }
};

// @desc    Register a new Vendor
// @route   POST /api/auth/vendor/signup
// @access  Public
const vendorSignup = async (req, res) => {
  const { name, email, phone, password, location, availability } = req.body;

  try {
    // Check if vendor already exists
    const vendorExists = await Vendor.findOne({ $or: [{ email }, { phone }] });
    if (vendorExists) {
      return res.status(400).json({
        success: false,
        message: 'A partner with this email or phone number already exists'
      });
    }

    // Create vendor (defaults: kycStatus is 'pending', isBlocked is false)
    const vendor = new Vendor({
      name,
      email,
      phone,
      password,
      location: location || { type: 'Point', coordinates: [0, 0] },
      availability: availability || { isAvailable: true, slots: undefined }
    });

    await vendor.save();

    // Generate token
    const token = generateToken(vendor._id, 'vendor');

    res.status(201).json({
      success: true,
      message: 'Partner registered successfully. Please upload KYC documents for review.',
      token,
      profile: {
        id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        role: 'vendor',
        kycStatus: 'pending'
      }
    });
  } catch (error) {
    console.error('Vendor signup error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during partner signup' });
  }
};

// @desc    Authenticate Vendor & get token
// @route   POST /api/auth/vendor/login
// @access  Public
const vendorLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find vendor and explicitly select password field
    const vendor = await Vendor.findOne({ email }).select('+password');
    if (!vendor) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await vendor.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check if vendor is blocked
    if (vendor.isBlocked) {
      return res.status(403).json({ success: false, message: 'Your partner account has been blocked' });
    }

    // Generate token
    const token = generateToken(vendor._id, 'vendor');

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      profile: {
        id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        role: 'vendor',
        kycStatus: vendor.kycStatus
      }
    });
  } catch (error) {
    console.error('Vendor login error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during partner login' });
  }
};

// @desc    Authenticate Admin & get token
// @route   POST /api/auth/admin/login
// @access  Public
const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find admin and explicitly select password field
    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(admin._id, 'admin');

    res.status(200).json({
      success: true,
      message: 'Admin logged in successfully',
      token,
      profile: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin login error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during admin login' });
  }
};

// @desc    Get logged in user profile
// @route   GET /api/auth/user/profile
// @access  Private/User
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching user profile' });
  }
};

// @desc    Add address to user profile
// @route   POST /api/auth/user/address
// @access  Private/User
const addUserAddress = async (req, res) => {
  const { street, city, state, zipCode, isDefault } = req.body;

  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    user.addresses.push({
      street,
      city,
      state,
      zipCode,
      isDefault: isDefault || false
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Address added successfully',
      data: user.addresses
    });
  } catch (error) {
    console.error('Add address error:', error.message);
    res.status(500).json({ success: false, message: 'Server error adding address' });
  }
};

// @desc    Delete address from user profile
// @route   DELETE /api/auth/user/address/:addressId
// @access  Private/User
const deleteUserAddress = async (req, res) => {
  const { addressId } = req.params;

  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.addresses = user.addresses.filter(
      (addr) => addr._id && addr._id.toString() !== addressId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
      data: user.addresses
    });
  } catch (error) {
    console.error('Delete address error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting address' });
  }
};

// @desc    Get logged in vendor profile
// @route   GET /api/auth/vendor/profile
// @access  Private/Vendor
const getVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendor._id).populate('services.service');
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    console.error('Get vendor profile error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching vendor profile' });
  }
};

// @desc    Update vendor profile (basic info & availability toggle)
// @route   PUT /api/auth/vendor/profile
// @access  Private/Vendor
const updateVendorProfile = async (req, res) => {
  const { name, phone, description, experience, serviceRadiusKm, isAvailable } = req.body;

  try {
    const vendor = await Vendor.findById(req.vendor._id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.name = name || vendor.name;
    vendor.phone = phone || vendor.phone;
    if (description !== undefined) vendor.description = description;
    if (experience !== undefined) vendor.experience = experience;
    if (serviceRadiusKm !== undefined) vendor.serviceRadiusKm = Number(serviceRadiusKm);
    
    if (typeof isAvailable === 'boolean') {
      vendor.availability = { isAvailable };
    }

    await vendor.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: vendor
    });
  } catch (error) {
    console.error('Update vendor profile error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

// @desc    Update vendor offered services and custom pricing
// @route   PUT /api/auth/vendor/services
// @access  Private/Vendor
const updateVendorServices = async (req, res) => {
  const { services } = req.body; // Array: [{ service: ObjectId, price: Number }]

  try {
    const vendor = await Vendor.findById(req.vendor._id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.services = services || vendor.services;
    await vendor.save();

    res.status(200).json({
      success: true,
      message: 'Offered services updated successfully',
      data: vendor.services
    });
  } catch (error) {
    console.error('Update vendor services error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating services' });
  }
};

// @desc    Submit KYC details & coordinates
// @route   PUT /api/auth/vendor/kyc
// @access  Private/Vendor
const submitVendorKYC = async (req, res) => {
  const { coordinates, description, idProof, certification, serviceRadiusKm } = req.body; // coordinates: [lng, lat]

  try {
    const vendor = await Vendor.findById(req.vendor._id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    if (description) {
      vendor.description = description;
    }

    if (serviceRadiusKm) {
      vendor.serviceRadiusKm = serviceRadiusKm;
    }

    if (idProof || certification) {
      if (idProof) vendor.kycDocs.idProof = idProof;
      if (certification) vendor.kycDocs.certification = certification;
    }

    if (coordinates && coordinates.length === 2) {
      vendor.location = {
        type: 'Point',
        coordinates: [parseFloat(coordinates[0]), parseFloat(coordinates[1])]
      };
    }

    // Enforce business rule: KYC submission sets status to pending
    // BUT only if they are not already approved (prevent resetting approved vendors on profile update)
    if (vendor.kycStatus !== 'approved') {
      vendor.kycStatus = 'pending';
    }
    
    await vendor.save();

    try {
      const { getIO } = require('../socket');
      getIO().to('admin').emit('new_vendor_kyc', vendor);
    } catch (socketErr) {
      console.error('Socket emission failed:', socketErr.message);
    }

    res.status(200).json({
      success: true,
      message: 'KYC verified and approved successfully!',
      data: vendor
    });
  } catch (error) {
    console.error('Submit vendor KYC error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating KYC status' });
  }
};

// @desc    Save user push subscription
// @route   POST /api/auth/user/subscribe
// @access  Private/User
const saveUserPushSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.pushSubscription = req.body;
    await user.save();
    res.status(200).json({ success: true, message: 'Push subscription saved' });
  } catch (error) {
    console.error('saveUserPushSubscription Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Save vendor push subscription
// @route   POST /api/auth/vendor/subscribe
// @access  Private/Vendor
const saveVendorPushSubscription = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendor._id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    vendor.pushSubscription = req.body;
    await vendor.save();
    res.status(200).json({ success: true, message: 'Push subscription saved' });
  } catch (error) {
    console.error('saveVendorPushSubscription Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  userSignup,
  userLogin,
  vendorSignup,
  vendorLogin,
  adminLogin,
  getUserProfile,
  addUserAddress,
  deleteUserAddress,
  getVendorProfile,
  updateVendorProfile,
  updateVendorServices,
  submitVendorKYC,
  saveUserPushSubscription,
  saveVendorPushSubscription
};
