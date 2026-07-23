const Vendor = require('../models/Vendor');

// @desc    Geospatial nearby search for approved, available vendors
// @route   GET /api/vendors/nearby
// @access  Public
const getNearbyVendors = async (req, res) => {
  const { lng, lat, maxDistance, serviceId } = req.query;

  if (!lng || !lat) {
    return res.status(400).json({
      success: false,
      message: 'Please provide coordinates (lng and lat query parameters)'
    });
  }

  try {
    // We use a MongoDB aggregation pipeline for dynamic radius matching
    // Max search space bounded to 50km for performance
    const maxSearchRadius = 50000;

    const pipeline = [
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          distanceField: 'calculatedDistance', // in meters
          maxDistance: maxSearchRadius,
          spherical: true
        }
      },
      {
        $match: {
          kycStatus: 'approved',
          isBlocked: false,
          'availability.isAvailable': true
        }
      }
    ];

    // Filter by offered service if provided
    if (serviceId) {
      const mongoose = require('mongoose');
      pipeline.push({
        $match: {
          'services.service': new mongoose.Types.ObjectId(serviceId)
        }
      });
    }

    // Dynamic Radius Filter: vendor's calculatedDistance must be <= vendor's serviceRadiusKm (converted to meters)
    pipeline.push({
      $match: {
        $expr: {
          $lte: ['$calculatedDistance', { $multiply: [{ $ifNull: ['$serviceRadiusKm', 10] }, 1000] }]
        }
      }
    });

    const vendors = await Vendor.aggregate(pipeline);

    res.status(200).json({
      success: true,
      count: vendors.length,
      data: vendors
    });
  } catch (error) {
    console.error('Nearby vendors search error:', error.message);
    res.status(500).json({ success: false, message: 'Server error searching for nearby vendors' });
  }
};

// @desc    Get Vendor Earnings Summary
// @route   GET /api/vendors/earnings-summary
// @access  Private/Vendor
const getVendorEarningsSummary = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const WalletTransaction = require('../models/WalletTransaction');
    
    const summary = await WalletTransaction.aggregate([
      {
        $match: {
          vendor: req.vendor._id,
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
      {
        $match: { 'bookingDoc.status': 'completed' } // ensure only completed bookings are counted
      },
      {
        $group: {
          _id: null,
          grossEarnings: { $sum: '$bookingDoc.price' },
          commissionPaid: {
            $sum: {
              $cond: [
                { $eq: ['$type', 'debit'] },
                '$amount',
                { $subtract: ['$bookingDoc.price', '$amount'] }
              ]
            }
          },
          netEarnings: {
            $sum: {
              $cond: [
                { $eq: ['$type', 'credit'] },
                '$amount',
                { $subtract: ['$bookingDoc.price', '$amount'] }
              ]
            }
          }
        }
      }
    ]);

    const data = summary[0] || { grossEarnings: 0, commissionPaid: 0, netEarnings: 0 };

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Earnings summary error:', error);
    res.status(500).json({ success: false, message: 'Server error calculating earnings' });
  }
};

// @desc    Get a vendor by ID
// @route   GET /api/vendors/:id
// @access  Public
const getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    console.error('Get vendor by ID error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getNearbyVendors,
  getVendorEarningsSummary,
  getVendorById
};
