import { useEffect, useMemo, useState } from 'react';
import Navigation from '../components/Navigation';
import api from '../utils/api';

const initialForm = {
  name: '',
  id: null
};

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState(initialForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const isEditMode = useMemo(() => Boolean(form.id), [form.id]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (err) {
      setError('Không thể tải danh sách danh mục');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setSuccess('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Tên danh mục là bắt buộc');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      if (isEditMode) {
        await api.put(`/categories/${form.id}`, { name: form.name.trim() });
        setSuccess('Cập nhật danh mục thành công');
      } else {
        await api.post('/categories', { name: form.name.trim() });
        setSuccess('Thêm danh mục thành công');
      }
      resetForm();
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể lưu danh mục');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setForm({ id: category._id, name: category.name });
    setSuccess('');
    setError('');
  };

  const handleDelete = async (id) => {
    setConfirmDeleteId(id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/categories/${id}`);
      if (form.id === id) {
        resetForm();
      }
      setSuccess('Đã xoá danh mục');
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể xoá danh mục');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">Quản lý danh mục</h2>
              <p className="text-muted mb-0">Thêm, chỉnh sửa và xoá các danh mục sản phẩm</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-3">
                    {isEditMode ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
                  </h5>
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="categoryName" className="form-label">Tên danh mục *</label>
                      <input
                        id="categoryName"
                        type="text"
                        className="form-control"
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Ví dụ: Nước hoa nam"
                      />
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
                    <h5 className="card-title mb-0">Danh sách danh mục</h5>
                    <span className="text-muted small">
                      Tổng {categories.length} danh mục
                    </span>
                  </div>
                  {loading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : categories.length === 0 ? (
                    <div className="alert alert-info mb-0">
                      Chưa có danh mục nào.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table align-middle">
                        <thead>
                          <tr>
                            <th>Tên danh mục</th>
                            <th>Slug</th>
                            <th className="text-end">Hành động</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map((category) => (
                            <tr key={category._id}>
                              <td className="fw-semibold">{category.name}</td>
                              <td><code>{category.slug}</code></td>
                              <td className="text-end d-flex justify-content-end gap-2">
                                <button
                                  type="button"
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => handleEdit(category)}
                                >
                                  Sửa
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => handleDelete(category._id)}
                                  disabled={confirmDeleteId === category._id}
                                >
                                  {confirmDeleteId === category._id ? 'Đang xoá...' : 'Xoá'}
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


