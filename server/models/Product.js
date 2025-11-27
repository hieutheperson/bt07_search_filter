const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  volume: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  attributes: {
    brand: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Attribute',
      required: true 
    },
    gender: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Attribute',
      required: true 
    },
    origin: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Attribute',
      required: true 
    },
    concentration: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Attribute',
      required: true 
    },
    perfumer: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Attribute' 
    },
    scentGroup: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Attribute' 
    },
    style: { type: String, trim: true }
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  variants: {
    type: [variantSchema],
    required: true,
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'Sản phẩm phải có ít nhất một biến thể'
    }
  },
  images: {
    type: [String],
    default: [],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'Sản phẩm phải có ít nhất một ảnh'
    }
  },
  slug: { type: String, required: true, unique: true, trim: true },
  isActive: { type: Boolean, default: true },
  promotion: {
    type: {
      isActive: { type: Boolean, default: false },
      discountPercent: { type: Number, default: 0, min: 0, max: 100 },
      discountAmount: { type: Number, default: 0, min: 0 }
    },
    default: { isActive: false, discountPercent: 0, discountAmount: 0 }
  },
  views: { type: Number, default: 0, min: 0 }
}, {
  timestamps: true
});

// Indexes
productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ views: -1 });
productSchema.index({ 'promotion.isActive': 1 });
productSchema.index({ 'attributes.brand': 1 });
productSchema.index({ 'attributes.gender': 1 });
productSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Product', productSchema);

