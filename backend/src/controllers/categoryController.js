const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({});
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    console.error('Get categories error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching categories' });
  }
};

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    console.error('Get category error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching category' });
  }
};

// @desc    Create new category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  const { name, description, commissionPercent } = req.body;
  let iconUrl = req.body.icon || 'Sparkles';
  if (req.file) {
    iconUrl = req.file.path;
  }

  try {
    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = new Category({ name, description, icon: iconUrl, commissionPercent });
    await category.save();

    res.status(201).json({ success: true, message: 'Category created successfully', data: category });
  } catch (error) {
    console.error('Create category error:', error.message);
    res.status(500).json({ success: false, message: 'Server error creating category' });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.icon = req.file.path;
    }

    const category = await Category.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.status(200).json({ success: true, message: 'Category updated successfully', data: category });
  } catch (error) {
    console.error('Update category error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating category' });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    // Check for orphaned references
    const Service = require('../models/Service');
    const linkedServices = await Service.countDocuments({ category: req.params.id });
    if (linkedServices > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot delete category. It is referenced by ${linkedServices} service(s). Delete the services first.` 
      });
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting category' });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
