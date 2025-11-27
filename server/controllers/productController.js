const productService = require('../services/productService');

const productController = {
  async getProducts(req, res) {
    try {
      const { 
        brand,
        gender, 
        origin,
        concentration,
        perfumer,
        scentGroup,
        category, 
        search,
        minPrice,
        maxPrice,
        hasPromotion,
        minViews,
        sortBy,
        sortOrder,
        page = 1, 
        limit = 12 
      } = req.query;

      const result = await productService.getProducts({
        brand,
        gender,
        origin,
        concentration,
        perfumer,
        scentGroup,
        category,
        search,
        minPrice,
        maxPrice,
        hasPromotion,
        minViews,
        sortBy,
        sortOrder,
        page: Number(page),
        limit: Number(limit)
      });
      res.json(result);
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({ error: 'Không thể lấy danh sách sản phẩm' });
    }
  },

  async getProductDetail(req, res) {
    try {
      const product = await productService.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: 'Sản phẩm không tồn tại' });
      }
      res.json(product);
    } catch (error) {
      console.error('Get product detail error:', error);
      res.status(500).json({ error: 'Không thể lấy thông tin sản phẩm' });
    }
  },

  async createProduct(req, res) {
    try {
      const product = await productService.createProduct(req.body);
      res.status(201).json(product);
    } catch (error) {
      console.error('Create product error:', error);
      const status = error.statusCode || 500;
      const message = error.statusCode ? error.message : 'Không thể tạo sản phẩm mới';
      res.status(status).json({ error: message });
    }
  },

  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const product = await productService.updateProduct(id, req.body);
      if (!product) {
        return res.status(404).json({ error: 'Sản phẩm không tồn tại' });
      }
      res.json(product);
    } catch (error) {
      console.error('Update product error:', error);
      const status = error.statusCode || 500;
      const message = error.statusCode ? error.message : 'Không thể cập nhật sản phẩm';
      res.status(status).json({ error: message });
    }
  }
};

module.exports = productController;

