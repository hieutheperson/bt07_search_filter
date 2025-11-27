const categoryService = require('../services/categoryService');

const categoryController = {
  async getCategories(req, res) {
    try {
      const categories = await categoryService.getAllCategories();
      res.json(categories);
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ error: 'Không thể lấy danh sách danh mục' });
    }
  },

  async createCategory(req, res) {
    try {
      const category = await categoryService.createCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      console.error('Create category error:', error);
      const status = error.statusCode || 500;
      const message = error.statusCode ? error.message : 'Không thể tạo danh mục';
      res.status(status).json({ error: message });
    }
  },

  async updateCategory(req, res) {
    try {
      const category = await categoryService.updateCategory(req.params.id, req.body);
      res.json(category);
    } catch (error) {
      console.error('Update category error:', error);
      const status = error.statusCode || 500;
      const message = error.statusCode ? error.message : 'Không thể cập nhật danh mục';
      res.status(status).json({ error: message });
    }
  },

  async deleteCategory(req, res) {
    try {
      await categoryService.deleteCategory(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete category error:', error);
      const status = error.statusCode || 500;
      const message = error.statusCode ? error.message : 'Không thể xoá danh mục';
      res.status(status).json({ error: message });
    }
  }
};

module.exports = categoryController;


