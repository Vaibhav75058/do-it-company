const express = require('express');
const {
  getServices,
  getMostBookedServices,
  getServiceById,
  createService,
  updateService,
  deleteService
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const router = express.Router();

// Public routes
router.get('/top/most-booked', getMostBookedServices);
router.get('/', getServices);
router.get('/:id', getServiceById);

// Admin-only routes
router.post('/', protect, authorize('admin'), upload.single('image'), createService);
router.put('/:id', protect, authorize('admin'), upload.single('image'), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

module.exports = router;
