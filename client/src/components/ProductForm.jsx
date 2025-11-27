import { useEffect, useMemo, useState } from 'react';
import { getAttributeValue } from '../utils/productUtils';
import api from '../utils/api';

const genderOptions = ['Nam', 'Nữ', 'Unisex'];

const initialState = {
  name: '',
  description: '',
  brand: '',
  gender: 'Nam',
  origin: '',
  concentration: '',
  style: '',
  scentGroup: '',
  imagesText: '',
  isActive: true
};

export default function ProductForm({ selectedProduct, onSuccess, onCancel }) {
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (selectedProduct) {
      setFormData({
        name: selectedProduct.name || '',
        description: selectedProduct.description || '',
        brand: getAttributeValue(selectedProduct.attributes?.brand) || '',
        gender: getAttributeValue(selectedProduct.attributes?.gender) || 'Nam',
        origin: getAttributeValue(selectedProduct.attributes?.origin) || '',
        concentration: getAttributeValue(selectedProduct.attributes?.concentration) || '',
        style: selectedProduct.attributes?.style || '',
        scentGroup: getAttributeValue(selectedProduct.attributes?.scentGroup) || '',
        imagesText: (selectedProduct.images || []).join('\n'),
        isActive: selectedProduct.isActive ?? true
      });
      setSuccess('');
      setError('');
    } else {
      setFormData({ ...initialState });
      setSuccess('');
      setError('');
    }
  }, [selectedProduct]);

  const modeLabel = useMemo(
    () => (selectedProduct ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'),
    [selectedProduct]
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

  const validateForm = () => {
    if (!formData.name.trim()) return 'Tên sản phẩm là bắt buộc';
    if (!formData.description.trim()) return 'Mô tả sản phẩm là bắt buộc';
    if (!formData.brand.trim()) return 'Thương hiệu là bắt buộc';
    if (!formData.origin.trim()) return 'Xuất xứ là bắt buộc';
    if (!formData.concentration.trim()) return 'Nồng độ là bắt buộc';
    if (!formData.style.trim()) return 'Phong cách là bắt buộc';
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

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      attributes: {
        brand: formData.brand.trim(),
        gender: formData.gender,
        origin: formData.origin.trim(),
        concentration: formData.concentration.trim(),
        style: formData.style.trim(),
        ...(formData.scentGroup.trim() ? { scentGroup: formData.scentGroup.trim() } : {})
      },
      images: formData.imagesText
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean),
      isActive: formData.isActive
    };

    setLoading(true);

    try {
      const productId = selectedProduct?._id || selectedProduct?.id;
      if (productId) {
        await api.put(`/products/${productId}`, payload);
        setSuccess('Cập nhật sản phẩm thành công');
      } else {
        await api.post('/products', payload);
        setSuccess('Thêm sản phẩm thành công');
        setFormData({ ...initialState });
      }
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể lưu sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="card-title mb-0">{modeLabel}</h5>
          {selectedProduct && (
            <button className="btn btn-link text-danger p-0" onClick={() => onCancel && onCancel()}>
              Hủy chỉnh sửa
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Tên sản phẩm</label>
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
                <label htmlFor="brand" className="form-label">Thương hiệu</label>
                <input
                  type="text"
                  className="form-control"
                  id="brand"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="Ví dụ: Dior"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="gender" className="form-label">Giới tính</label>
                <select
                  className="form-select"
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  {genderOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="origin" className="form-label">Xuất xứ</label>
                <input
                  type="text"
                  className="form-control"
                  id="origin"
                  name="origin"
                  value={formData.origin}
                  onChange={handleChange}
                  placeholder="Ví dụ: Pháp"
                />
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

            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="description" className="form-label">Mô tả</label>
                <textarea
                  className="form-control"
                  id="description"
                  name="description"
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="concentration" className="form-label">Nồng độ</label>
                <input
                  type="text"
                  className="form-control"
                  id="concentration"
                  name="concentration"
                  value={formData.concentration}
                  onChange={handleChange}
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
                />
              </div>

              <div className="mb-3">
                <label htmlFor="scentGroup" className="form-label">Nhóm hương (tuỳ chọn)</label>
                <input
                  type="text"
                  className="form-control"
                  id="scentGroup"
                  name="scentGroup"
                  value={formData.scentGroup}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="imagesText" className="form-label">
                  Danh sách ảnh (mỗi dòng một URL)
                </label>
                <textarea
                  className="form-control"
                  id="imagesText"
                  name="imagesText"
                  rows="3"
                  value={formData.imagesText}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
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

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ backgroundColor: '#e91e63', borderColor: '#e91e63' }}
            >
              {loading ? 'Đang lưu...' : selectedProduct ? 'Cập nhật' : 'Thêm sản phẩm'}
            </button>
            {selectedProduct && (
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

