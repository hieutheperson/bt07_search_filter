import { useEffect, useMemo, useState } from 'react';
import Navigation from '../components/Navigation';
import api from '../utils/api';

const attributeTypes = [
  { value: 'brand', label: 'Thương hiệu' },
  { value: 'gender', label: 'Giới tính' },
  { value: 'origin', label: 'Xuất xứ' },
  { value: 'concentration', label: 'Nồng độ' },
  { value: 'perfumer', label: 'Nhà điều chế' },
  { value: 'scentGroup', label: 'Nhóm hương' }
];

const initialForm = {
  type: 'brand',
  value: '',
  isActive: true,
  id: null
};

export default function AdminAttributes() {
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState(initialForm);
  const [selectedType, setSelectedType] = useState('brand');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const isEditMode = useMemo(() => Boolean(form.id), [form.id]);

  useEffect(() => {
    fetchAttributes();
  }, [selectedType]);

  const fetchAttributes = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/attributes/${selectedType}?includeInactive=true`);
      setAttributes(response.data || []);
    } catch (err) {
      setError('Không thể tải danh sách thuộc tính');
      setAttributes([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ ...initialForm, type: selectedType });
    setSuccess('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.value.trim()) {
      setError('Giá trị thuộc tính là bắt buộc');
      return;
    }
    // Use selectedType for new attributes, form.type for editing
    const attributeType = isEditMode ? form.type : selectedType;
    if (!attributeType) {
      setError('Loại thuộc tính là bắt buộc');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      if (isEditMode) {
        await api.put(`/attributes/${form.id}`, {
          type: form.type,
          value: form.value.trim(),
          isActive: form.isActive
        });
        setSuccess('Cập nhật thuộc tính thành công');
      } else {
        await api.post('/attributes', {
          type: attributeType,
          value: form.value.trim(),
          isActive: form.isActive
        });
        setSuccess('Thêm thuộc tính thành công');
      }
      resetForm();
      fetchAttributes();
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể lưu thuộc tính');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (attribute) => {
    setForm({
      id: attribute._id,
      type: attribute.type,
      value: attribute.value,
      isActive: attribute.isActive !== false
    });
    if (selectedType !== attribute.type) {
      setSelectedType(attribute.type);
    }
    setSuccess('');
    setError('');
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    const attribute = attributes.find(a => a._id === id);
    if (!attribute) return;
    
    const confirmMessage = `Bạn có chắc chắn muốn xóa thuộc tính "${attribute.value}"?`;
    if (!window.confirm(confirmMessage)) {
      return;
    }
    
    setConfirmDeleteId(id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/attributes/${id}`);
      if (form.id === id) {
        resetForm();
      }
      setSuccess('Đã xoá thuộc tính thành công');
      fetchAttributes();
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể xoá thuộc tính');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleTypeChange = (newType) => {
    if (isEditMode && form.type !== newType) {
      if (!window.confirm('Bạn đang chỉnh sửa một thuộc tính. Thay đổi loại sẽ hủy chỉnh sửa. Tiếp tục?')) {
        return;
      }
      resetForm();
    }
    setSelectedType(newType);
    if (!isEditMode) {
      setForm({ ...initialForm, type: newType });
    }
    setError('');
    setSuccess('');
  };

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">Quản lý thuộc tính</h2>
              <p className="text-muted mb-0">Thêm, chỉnh sửa và xoá các thuộc tính sản phẩm</p>
            </div>
          </div>

          {/* Type Filter */}
          <div className="mb-4">
            <label className="form-label fw-semibold">Loại thuộc tính</label>
            <select
              className="form-select"
              value={selectedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              style={{ maxWidth: '300px' }}
            >
              {attributeTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-3">
                    {isEditMode ? 'Chỉnh sửa thuộc tính' : 'Thêm thuộc tính mới'}
                  </h5>
                  <form onSubmit={handleSubmit}>
                    {isEditMode && (
                      <div className="mb-3">
                        <label className="form-label">Loại thuộc tính</label>
                        <input
                          type="text"
                          className="form-control"
                          value={attributeTypes.find(t => t.value === form.type)?.label || form.type}
                          disabled
                          style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                        />
                      </div>
                    )}
                    <div className="mb-3">
                      <label htmlFor="attributeValue" className="form-label">
                        Giá trị *
                      </label>
                      <input
                        id="attributeValue"
                        type="text"
                        className="form-control"
                        value={form.value}
                        onChange={(e) => setForm((prev) => ({ ...prev, value: e.target.value }))}
                        placeholder="Ví dụ: Chanel, Nam, Pháp, EDP..."
                      />
                    </div>
                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="isActive"
                          checked={form.isActive}
                          onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                        />
                        <label className="form-check-label" htmlFor="isActive">
                          Kích hoạt
                        </label>
                      </div>
                    </div>
                    {error && (
                      <div className="alert alert-danger py-2" role="alert">
                        {error}
                      </div>
                    )}
                    {success && (
                      <div className="alert alert-success py-2" role="alert">
                        {success}
                      </div>
                    )}
                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving}
                      >
                        {saving ? 'Đang lưu...' : isEditMode ? 'Cập nhật' : 'Thêm mới'}
                      </button>
                      {isEditMode && (
                        <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                          Huỷ
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-3">
                    <h5 className="card-title mb-0">
                      Danh sách {attributeTypes.find(t => t.value === selectedType)?.label.toLowerCase()}
                    </h5>
                    <span className="text-muted small">
                      Tổng {attributes.length} thuộc tính
                    </span>
                  </div>
                  {loading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : attributes.length === 0 ? (
                    <div className="alert alert-info mb-0">
                      Chưa có thuộc tính nào cho loại này.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table align-middle">
                        <thead>
                          <tr>
                            <th>Giá trị</th>
                            <th>Trạng thái</th>
                            <th className="text-end">Hành động</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attributes.map((attribute) => (
                            <tr key={attribute._id}>
                              <td className="fw-semibold">{attribute.value}</td>
                              <td>
                                <span className={`badge ${attribute.isActive !== false ? 'bg-success' : 'bg-secondary'}`}>
                                  {attribute.isActive !== false ? 'Kích hoạt' : 'Vô hiệu'}
                                </span>
                              </td>
                              <td className="text-end d-flex justify-content-end gap-2">
                                <button
                                  type="button"
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => handleEdit(attribute)}
                                >
                                  Sửa
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => handleDelete(attribute._id)}
                                  disabled={confirmDeleteId === attribute._id}
                                >
                                  {confirmDeleteId === attribute._id ? 'Đang xoá...' : 'Xoá'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

