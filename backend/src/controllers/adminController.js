const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Booking = require('../models/Booking');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalVendors = await Vendor.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const pendingKYCVendors = await Vendor.countDocuments({ kycStatus: 'pending' });

    const completedBookings = await Booking.find({ status: 'completed' });
    const totalRevenue = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);

    // 1. Real Dynamic Monthly Financial Growth & Volume Aggregation from Database
    const monthlyAggregation = await Booking.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$price' },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyAnalytics = monthlyAggregation.map(item => ({
      month: monthNames[item._id.month - 1] + (item._id.year !== new Date().getFullYear() ? ` '${String(item._id.year).slice(-2)}` : ''),
      revenue: item.revenue,
      bookings: item.bookings
    }));

    // 2. Real Dynamic Service Category Share Aggregation from Database
    const categoryAggregation = await Booking.aggregate([
      { $match: { status: 'completed' } },
      {
        $lookup: {
          from: 'services',
          localField: 'service',
          foreignField: '_id',
          as: 'serviceDoc'
        }
      },
      { $unwind: '$serviceDoc' },
      {
        $lookup: {
          from: 'categories',
          localField: 'serviceDoc.category',
          foreignField: '_id',
          as: 'categoryDoc'
        }
      },
      { $unwind: '$categoryDoc' },
      {
        $group: {
          _id: '$categoryDoc.name',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const totalCategoryBookings = categoryAggregation.reduce((sum, c) => sum + c.count, 0);
    const colors = ['bg-blue-600', 'bg-emerald-500', 'bg-indigo-600', 'bg-rose-500', 'bg-amber-500', 'bg-purple-600'];

    const categoryDistribution = categoryAggregation.map((cat, idx) => ({
      name: cat._id,
      count: cat.count,
      percent: totalCategoryBookings > 0 ? Math.round((cat.count / totalCategoryBookings) * 100) : 0,
      color: colors[idx % colors.length]
    }));

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalVendors,
        totalBookings,
        totalRevenue,
        pendingKYCVendors,
        monthlyAnalytics,
        categoryDistribution
      }
    });
  } catch (error) {
    console.error('Get stats error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching stats' });
  }
};

// @desc    Get paginated users list
// @route   GET /api/admin/users
// @access  Private/Admin
const getAdminUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const search = req.query.search || '';

  try {
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const startIndex = (page - 1) * limit;
    const total = await User.countDocuments(query);
    const users = await User.find(query).skip(startIndex).limit(limit).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching users' });
  }
};

// @desc    Toggle block status of a user
// @route   PUT /api/admin/users/:id/block
// @access  Private/Admin
const toggleUserBlock = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User successfully ${user.isBlocked ? 'blocked' : 'unblocked'}`,
      data: { isBlocked: user.isBlocked }
    });
  } catch (error) {
    console.error('Toggle block error:', error.message);
    res.status(500).json({ success: false, message: 'Server error toggling block status' });
  }
};

// @desc    Get paginated vendors list with wallet, dues & earnings metrics
// @route   GET /api/admin/vendors
// @access  Private/Admin
const getAdminVendors = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const search = req.query.search || '';
  const statusFilter = req.query.status || '';

  try {
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    if (statusFilter) {
      query.kycStatus = statusFilter;
    }

    const startIndex = (page - 1) * limit;
    const total = await Vendor.countDocuments(query);
    const rawVendors = await Vendor.find(query).skip(startIndex).limit(limit).select('-password').sort({ createdAt: -1 });

    const WalletTransaction = require('../models/WalletTransaction');

    // Enrich vendors with financial metrics (Gross Earnings, Commission Deducted, Net Earnings, Dues Status)
    const vendors = await Promise.all(rawVendors.map(async (v) => {
      const vendorObj = v.toObject();
      
      // Calculate Gross Earnings from Completed Bookings
      const completedBookings = await Booking.find({ vendor: v._id, status: 'completed' });
      const grossEarnings = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);
      const totalJobsCompleted = completedBookings.length;

      // Calculate Total Commission Deducted from Wallet
      const commissionTxs = await WalletTransaction.find({
        vendor: v._id,
        status: 'completed',
        reason: 'commission_deduction'
      });
      const totalCommissionDeducted = commissionTxs.reduce((sum, t) => sum + (t.amount || 0), 0);

      const netEarnings = Math.max(0, grossEarnings - totalCommissionDeducted);
      const balance = v.walletBalance || 0;

      let duesStatus = 'clean';
      let duesLabel = 'No Dues / Clean';
      if (balance < -200) {
        duesStatus = 'blocked';
        duesLabel = `Blocked (Dues exceed -₹200 limit)`;
      } else if (balance < 0) {
        duesStatus = 'pending';
        duesLabel = `Dues Pending (₹${Math.abs(balance).toFixed(2)})`;
      }

      return {
        ...vendorObj,
        grossEarnings: Number(grossEarnings.toFixed(2)),
        totalCommissionDeducted: Number(totalCommissionDeducted.toFixed(2)),
        netEarnings: Number(netEarnings.toFixed(2)),
        totalJobsCompleted,
        duesStatus,
        duesLabel
      };
    }));

    res.status(200).json({
      success: true,
      count: vendors.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: vendors
    });
  } catch (error) {
    console.error('Get vendors error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching vendors' });
  }
};

// @desc    Get a single vendor by ID
// @route   GET /api/admin/vendors/:id
// @access  Private/Admin
const getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id)
      .select('-password')
      .populate({
        path: 'services.service',
        select: 'name category price type',
        populate: {
          path: 'category',
          select: 'name'
        }
      });
      
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    console.error('Get vendor by ID error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching vendor' });
  }
};

// @desc    Get Admin Commission Summary
// @route   GET /api/admin/commission-summary
// @access  Private/Admin
const getCommissionSummary = async (req, res) => {
  try {
    const WalletTransaction = require('../models/WalletTransaction');
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const basePipeline = [
      {
        $match: {
          status: 'completed',
          reason: { $in: ['settlement', 'commission_deduction'] }
        }
      },
      {
        $lookup: {
          from: 'bookings',
          localField: 'booking',
          foreignField: '_id',
          as: 'bookingDoc'
        }
      },
      { $unwind: '$bookingDoc' },
      { $match: { 'bookingDoc.status': 'completed' } }
    ];

    // Total Commission Collected
    const totalResult = await WalletTransaction.aggregate([
      ...basePipeline,
      {
        $group: {
          _id: null,
          totalCommission: {
            $sum: {
              $cond: [
                { $eq: ['$type', 'debit'] },
                '$amount',
                { $subtract: ['$bookingDoc.price', '$amount'] }
              ]
            }
          }
        }
      }
    ]);
    const totalCommission = totalResult.length > 0 ? totalResult[0].totalCommission : 0;

    // Per-vendor breakdown with pagination
    const vendorResult = await WalletTransaction.aggregate([
      ...basePipeline,
      {
        $group: {
          _id: '$vendor',
          commissionPaid: {
            $sum: {
              $cond: [
                { $eq: ['$type', 'debit'] },
                '$amount',
                { $subtract: ['$bookingDoc.price', '$amount'] }
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'vendors',
          localField: '_id',
          foreignField: '_id',
          as: 'vendorDoc'
        }
      },
      { $unwind: '$vendorDoc' },
      {
        $project: {
          _id: 1,
          commissionPaid: 1,
          vendorName: '$vendorDoc.name',
          vendorEmail: '$vendorDoc.email',
          vendorPhone: '$vendorDoc.phone'
        }
      },
      { $sort: { commissionPaid: -1 } },
      {
        $facet: {
          metadata: [ { $count: 'total' } ],
          data: [ { $skip: skip }, { $limit: limit } ]
        }
      }
    ]);

    const vendorData = vendorResult[0].data;
    const totalVendors = vendorResult[0].metadata.length > 0 ? vendorResult[0].metadata[0].total : 0;

    res.status(200).json({
      success: true,
      data: {
        totalCommission,
        vendors: vendorData,
        pagination: {
          page,
          limit,
          totalVendors,
          totalPages: Math.ceil(totalVendors / limit)
        }
      }
    });
  } catch (error) {
    console.error('Commission summary error:', error);
    res.status(500).json({ success: false, message: 'Server error calculating commission summary' });
  }
};

// @desc    Toggle block status of a vendor
// @route   PUT /api/admin/vendors/:id/block
// @access  Private/Admin
const toggleVendorBlock = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.isBlocked = !vendor.isBlocked;
    await vendor.save();

    res.status(200).json({
      success: true,
      message: `Vendor successfully ${vendor.isBlocked ? 'blocked' : 'unblocked'}`,
      data: { isBlocked: vendor.isBlocked }
    });
  } catch (error) {
    console.error('Toggle vendor block error:', error.message);
    res.status(500).json({ success: false, message: 'Server error toggling block status' });
  }
};

// @desc    Approve or reject Vendor KYC
// @route   PUT /api/admin/vendors/:id/kyc
// @access  Private/Admin
const reviewVendorKYC = async (req, res) => {
  const { status } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
  }

  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.kycStatus = status;
    await vendor.save();

    try {
      const { getIO } = require('../socket');
      getIO().to(`vendor_${vendor._id}`).emit('kyc_status_updated', vendor);
    } catch (socketErr) {
      console.error('Socket emission failed:', socketErr.message);
    }

    res.status(200).json({
      success: true,
      message: `Vendor KYC status successfully updated to ${status}`,
      data: { kycStatus: vendor.kycStatus }
    });
  } catch (error) {
    console.error('Review KYC error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating KYC status' });
  }
};

// @desc    Get paginated bookings list
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAdminBookings = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const statusFilter = req.query.status || '';

  try {
    const query = {};
    if (statusFilter === 'live') {
      query.status = { $in: ['pending', 'accepted', 'in_progress'] };
    } else if (statusFilter) {
      query.status = statusFilter;
    }

    const startIndex = (page - 1) * limit;
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('user', 'name email')
      .populate('vendor', 'name email')
      .populate('service', 'name price')
      .skip(startIndex)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching bookings' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    await user.deleteOne();
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
};

// @desc    Delete a vendor
// @route   DELETE /api/admin/vendors/:id
// @access  Private/Admin
const deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    
    await vendor.deleteOne();
    res.status(200).json({ success: true, message: 'Vendor deleted successfully' });
  } catch (error) {
    console.error('Delete vendor error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting vendor' });
  }
};

module.exports = {
  getAdminStats,
  getAdminUsers,
  toggleUserBlock,
  getAdminVendors,
  toggleVendorBlock,
  reviewVendorKYC,
  getAdminBookings,
  deleteUser,
  deleteVendor,
  getVendorById,
  getCommissionSummary
};
