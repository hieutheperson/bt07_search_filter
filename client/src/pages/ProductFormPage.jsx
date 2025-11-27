import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import Navigation from '../components/Navigation';

const initialState = {
  name: '',
  description: '',
  brandId: '',
  genderId: '',
  originId: '',
  concentrationId: '',
  perfumerId: '',
  scentGroupId: '',
  style: '',
  imagesText: '',
  categoryId: '',
  variants: [{ volume: '', price: '' }],
  promotion: {
    isActive: false,
    discountPercent: 0,
    discountAmount: 0
  },
  isActive: true
};

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [attributes, setAttributes] = useState({
    brand: [],
    gender: [],
    origin: [],
    concentration: [],
    perfumer: [],
    scentGroup: []
  });
  const [attributesLoading, setAttributesLoading] = useState(false);

  const isEditMode = !!id;

  useEffect(() => {
    fetchCategories();
    fetchAttributes();
    if (id) {
      fetchProduct();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!isEditMode && categories.length > 0 && !formData.categoryId) {
      setFormData((prev) => ({
        ...prev,
        categoryId: categories[0]._id
      }));
    }
  }, [categories, isEditMode, formData.categoryId]);

  const fetchCategories = async () => {
    setCategoryLoading(true);
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (err) {
      setError('Không thể tải danh sách danh mục');
    } finally {
      setCategoryLoading(false);
    }
  };

  const fetchAttributes = async () => {
    setAttributesLoading(true);
    try {
      const types = ['brand', 'gender', 'origin', 'concentration', 'perfumer', 'scentGroup'];
      const fetchedAttributes = {};
      
      await Promise.all(
        types.map(async (type) => {
          try {
            const response = await api.get(`/attributes?type=${type}`);
            fetchedAttributes[type] = response.data || [];
          } catch (err) {
            console.error(`Error fetching ${type} attributes:`, err);
            fetchedAttributes[type] = [];
          }
        })
      );
      
      setAttributes(fetchedAttributes);
    } catch (err) {
      setError('Không thể tải danh sách thuộc tính');
    } finally {
      setAttributesLoading(false);
    }
  };

  const fetchProduct = async () => {
    setFetchLoading(true);
    try {
      const response = await api.get(`/products/${id}`);
      const product = response.data;
      
      setFormData({
        name: product.name || '',
        description: product.description || '',
        brandId: product.attributes?.brand?._id || product.attributes?.brand || '',
        genderId: product.attributes?.gender?._id || product.attributes?.gender || '',
        originId: product.attributes?.origin?._id || product.attributes?.origin || '',
        concentrationId: product.attributes?.concentration?._id || product.attributes?.concentration || '',
        perfumerId: product.attributes?.perfumer?._id || product.attributes?.perfumer || '',
        scentGroupId: product.attributes?.scentGroup?._id || product.attributes?.scentGroup || '',
        style: product.attributes?.style || '',
        imagesText: (product.images || []).join('\n'),
        categoryId: product.category?._id || '',
        variants: (product.variants || []).map(v => ({ volume: v.volume || '', price: v.price || '' })),
        promotion: product.promotion || { isActive: false, discountPercent: 0, discountAmount: 0 },
        isActive: product.isActive ?? true
      });
    } catch (err) {
      setError('Không thể tải thông tin sản phẩm');
    } finally {
      setFetchLoading(false);
    }
  };

  const modeLabel = useMemo(
    () => (isEditMode ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'),
    [isEditMode]
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };

  const handleVariantChange = (index, field, value) => {
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      newVariants[index] = { ...newVariants[index], [field]: value };
      return { ...prev, variants: newVariants };
    });
  };

  const handleAddVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { volume: '', price: '' }]
    }));
  };

  const handleRemoveVariant = (index) => {
    if (formData.variants.length > 1) {
      setFormData((prev) => ({
        ...prev,
        variants: prev.variants.filter((_, i) => i !== index)
      }));
    }
  };

  const handlePromotionChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      promotion: {
        ...prev.promotion,
        [field]: field === 'isActive' ? value : Number(value) || 0
      }
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Tên sản phẩm là bắt buộc';
    if (!formData.description.trim()) return 'Mô tả sản phẩm là bắt buộc';
    if (!formData.brandId) return 'Thương hiệu là bắt buộc';
    if (!formData.genderId) return 'Giới tính là bắt buộc';
    if (!formData.originId) return 'Xuất xứ là bắt buộc';
    if (!formData.concentrationId) return 'Nồng độ là bắt buộc';
    if (!formData.categoryId) return 'Danh mục là bắt buộc';
    
    const validVariants = formData.variants.filter(
      v => v.volume.trim() && v.price && Number(v.price) > 0
    );
    if (validVariants.length === 0) return 'Phải có ít nhất một biến thể hợp lệ với volume và price > 0';
    
    if (formData.promotion.isActive) {
      if (!formData.promotion.discountPercent && !formData.promotion.discountAmount) {
        return 'Khi bật khuyến mãi, phải nhập ít nhất một trong hai: % giảm giá hoặc số tiền giảm';
      }
    }
    
    const images = formData.imagesText
      .split('\n')
      .map((url) => url.trim())
      .filter(Boolean);
    if (images.length === 0) return 'Vui lòng cung cấp ít nhất một ảnh';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    // Build attributes object with ObjectIds
    const attributesObj = {
      brand: formData.brandId,
      gender: formData.genderId,
      origin: formData.originId,
      concentration: formData.concentrationId,
      ...(formData.perfumerId ? { perfumer: formData.perfumerId } : {}),
      ...(formData.scentGroupId ? { scentGroup: formData.scentGroupId } : {}),
      ...(formData.style.trim() ? { style: formData.style.trim() } : {})
    };

    // Build variants array
    const variants = formData.variants
      .filter(v => v.volume.trim() && v.price && Number(v.price) > 0)
      .map(v => ({
        volume: v.volume.trim(),
        price: Number(v.price)
      }));

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      attributes: attributesObj,
      categoryId: formData.categoryId,
      variants,
      images: formData.imagesText
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean),
      promotion: formData.promotion,
      isActive: formData.isActive
    };

    setLoading(true);

    try {
      if (isEditMode) {
        await api.put(`/products/${id}`, payload);
        setSuccess('Cập nhật sản phẩm thành công');
      } else {
        await api.post('/products', payload);
        setSuccess('Thêm sản phẩm thành công');
        setFormData({
          ...initialState,
          categoryId: categories[0]?._id || ''
        });
      }
      setTimeout(() => {
        navigate('/admin/products');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể lưu sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/products');
  };

  if (fetchLoading || attributesLoading) {
    return (
      <div className="app-gradient-bg min-vh-100">
        <Navigation />
        <div className="container py-4">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Đang tải...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">{modeLabel}</h2>
              <p className="text-muted mb-0">Điền thông tin chi tiết sản phẩm</p>
            </div>
            <button className="btn btn-outline-secondary" onClick={handleCancel}>
              ← Quay lại
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6">
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Tên sản phẩm *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Nhập tên sản phẩm"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="categoryId" className="form-label">Danh mục *</label>
                  <select
                    className="form-select"
                    id="categoryId"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    disabled={categoryLoading || categories.length === 0}
                  >
                    {categories.length === 0 ? (
                      <option value="">Đang tải danh mục...</option>
                    ) : (
                      categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="brandId" className="form-label">Thương hiệu *</label>
                  <select
                    className="form-select"
                    id="brandId"
                    name="brandId"
                    value={formData.brandId}
                    onChange={handleChange}
                  >
                    <option value="">Chọn thương hiệu</option>
                    {attributes.brand.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="genderId" className="form-label">Giới tính *</label>
                  <select
                    className="form-select"
                    id="genderId"
                    name="genderId"
                    value={formData.genderId}
                    onChange={handleChange}
                  >
                    <option value="">Chọn giới tính</option>
                    {attributes.gender.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="originId" className="form-label">Xuất xứ *</label>
                  <select
                    className="form-select"
                    id="originId"
                    name="originId"
                    value={formData.originId}
                    onChange={handleChange}
                  >
                    <option value="">Chọn xuất xứ</option>
                    {attributes.origin.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="concentrationId" className="form-label">Nồng độ *</label>
                  <select
                    className="form-select"
                    id="concentrationId"
                    name="concentrationId"
                    value={formData.concentrationId}
                    onChange={handleChange}
                  >
                    <option value="">Chọn nồng độ</option>
                    {attributes.concentration.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="perfumerId" className="form-label">Nhà điều chế</label>
                  <select
                    className="form-select"
                    id="perfumerId"
                    name="perfumerId"
                    value={formData.perfumerId}
                    onChange={handleChange}
                  >
                    <option value="">Chọn nhà điều chế (tùy chọn)</option>
                    {attributes.perfumer.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="scentGroupId" className="form-label">Nhóm hương</label>
                  <select
                    className="form-select"
                    id="scentGroupId"
                    name="scentGroupId"
                    value={formData.scentGroupId}
                    onChange={handleChange}
                  >
                    <option value="">Chọn nhóm hương (tùy chọn)</option>
                    {attributes.scentGroup.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="col-md-6">
                <div className="mb-3">
                  <label htmlFor="description" className="form-label">Mô tả *</label>
                  <textarea
                    className="form-control"
                    id="description"
                    name="description"
                    rows="5"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Mô tả chi tiết về sản phẩm..."
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="style" className="form-label">Phong cách</label>
                  <input
                    type="text"
                    className="form-control"
                    id="style"
                    name="style"
                    value={formData.style}
                    onChange={handleChange}
                    placeholder="Ví dụ: Thanh lịch, Cổ điển"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Biến thể sản phẩm *</label>
                  {formData.variants.map((variant, index) => (
                    <div key={index} className="d-flex gap-2 mb-2">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Volume (VD: 100ML EDP)"
                        value={variant.volume}
                        onChange={(e) => handleVariantChange(index, 'volume', e.target.value)}
                      />
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Giá (VNĐ)"
                        value={variant.price}
                        onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                        min="0"
                      />
                      {formData.variants.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() => handleRemoveVariant(index)}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={handleAddVariant}
                  >
                    + Thêm biến thể
                  </button>
                </div>

                <div className="mb-3">
                  <label htmlFor="imagesText" className="form-label">
                    Danh sách ảnh (mỗi dòng một URL) *
                  </label>
                  <textarea
                    className="form-control"
                    id="imagesText"
                    name="imagesText"
                    rows="4"
                    value={formData.imagesText}
                    onChange={handleChange}
                    placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  />
                </div>

                <div className="card mb-3">
                  <div className="card-header">Khuyến mãi</div>
                  <div className="card-body">
                    <div className="form-check form-switch mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="promotionActive"
                        checked={formData.promotion.isActive}
                        onChange={(e) => handlePromotionChange('isActive', e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="promotionActive">
                        Có khuyến mãi
                      </label>
                    </div>
                    {formData.promotion.isActive && (
                      <>
                        <div className="mb-3">
                          <label htmlFor="discountPercent" className="form-label">
                            % Giảm giá (0-100)
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            id="discountPercent"
                            min="0"
                            max="100"
                            value={formData.promotion.discountPercent}
                            onChange={(e) => handlePromotionChange('discountPercent', e.target.value)}
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="discountAmount" className="form-label">
                            Số tiền giảm (VNĐ)
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            id="discountAmount"
                            min="0"
                            value={formData.promotion.discountAmount}
                            onChange={(e) => handlePromotionChange('discountAmount', e.target.value)}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="isActive">
                    Hiển thị sản phẩm
                  </label>
                </div>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success" role="alert">
                {success}
              </div>
            )}

            <div className="d-flex gap-2 justify-content-end mt-4">
              <button type="button" className="btn btn-outline-secondary" onClick={handleCancel}>
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Đang lưu...' : isEditMode ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
