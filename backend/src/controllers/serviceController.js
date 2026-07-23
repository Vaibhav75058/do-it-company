const Service = require('../models/Service');

// @desc    Get all services (supports optional category filter & pagination)
// @route   GET /api/services
// @access  Public
const getServices = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const total = await Service.countDocuments(filter);
    const services = await Service.find(filter)
      .populate('category')
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: services.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalItems: total
      },
      data: services
    });
  } catch (error) {
    console.error('Get services error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching services' });
  }
};

// @desc    Get most booked services
// @route   GET /api/services/top/most-booked
// @access  Public
const getMostBookedServices = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 4;
    // For now, we'll just return a random subset or first 'limit' services
    // A full implementation would aggregate the Bookings collection
    const services = await Service.find()
      .populate('category')
      .limit(limit);
      
    res.status(200).json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Get most booked services error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching most booked services' });
  }
};

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('category');
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    console.error('Get service error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching service' });
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private/Admin
const createService = async (req, res) => {
  const { category, name, description, price, duration } = req.body;
  let imageUrl = '';
  if (req.file) {
    imageUrl = req.file.path;
  }

  try {
    const service = new Service({
      category,
      name,
      description,
      basePrice: price,
      duration,
      image: imageUrl
    });

    await service.save();
    res.status(201).json({ success: true, message: 'Service created successfully', data: service });
  } catch (error) {
    console.error('Create service error:', error.message);
    res.status(500).json({ success: false, message: 'Server error creating service' });
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private/Admin
const updateService = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.price !== undefined) {
      updateData.basePrice = updateData.price;
      delete updateData.price;
    }
    
    if (req.file) {
      updateData.image = req.file.path;
    }

    const service = await Service.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.status(200).json({ success: true, message: 'Service updated successfully', data: service });
  } catch (error) {
    console.error('Update service error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating service' });
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteService = async (req, res) => {
  try {
    // Check for orphaned references in Vendors
    const Vendor = require('../models/Vendor');
    const linkedVendors = await Vendor.countDocuments({ 'services.service': req.params.id });
    if (linkedVendors > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete service. It is currently listed in ${linkedVendors} partner(s) pricing list.`
      });
    }

    // Check for orphaned references in Bookings
    const Booking = require('../models/Booking');
    const linkedBookings = await Booking.countDocuments({ service: req.params.id });
    if (linkedBookings > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete service. It is referenced in ${linkedBookings} booking(s).`
      });
    }

    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, message: 'Service deleted successfully', data: {} });
  } catch (error) {
    console.error('Delete service error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting service' });
  }
};

module.exports = {
  getServices,
  getMostBookedServices,
  getServiceById,
  createService,
  updateService,
  deleteService
};
