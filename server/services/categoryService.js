const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');

const createSlug = (name) => {
  return (name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const categoryService = {
  async getAllCategories() {
    return Category.find({})
      .sort({ name: 1 })
      .lean();
  },

  async createCategory({ name }) {
    const slug = createSlug(name);
    const category = await Category.create({ name: name.trim(), slug });
    return category.toObject();
  },

  async updateCategory(id, { name }) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Danh mục không hợp lệ');
      error.statusCode = 400;
      throw error;
    }
    const slug = createSlug(name);
    const category = await Category.findByIdAndUpdate(
      id,
      { $set: { name: name.trim(), slug } },
      { new: true, runValidators: true }
    ).lean();
    if (!category) {
      const error = new Error('Danh mục không tồn tại');
      error.statusCode = 404;
      throw error;
    }
    return category;
  },

  async deleteCategory(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Danh mục không hợp lệ');
      error.statusCode = 400;
      throw error;
    }
    const productCount = await Product.countDocuments({ category: id });
    if (productCount > 0) {
      const error = new Error('Không thể xoá danh mục khi còn sản phẩm đang sử dụng');
      error.statusCode = 400;
      throw error;
    }
    const result = await Category.findByIdAndDelete(id).lean();
    if (!result) {
      const error = new Error('Danh mục không tồn tại');
      error.statusCode = 404;
      throw error;
    }
    return result;
  }
};

module.exports = categoryService;


