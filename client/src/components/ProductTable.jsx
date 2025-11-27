import { useEffect, useState } from 'react';
import { Package, PencilLine } from 'lucide-react';
import { getAttributeValue } from '../utils/productUtils';
import api from '../utils/api';

const pageSizes = [5, 10, 20];

export default function ProductTable({ onEdit, refreshSignal = 0 }) {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = async (page = meta.page, limit = meta.limit) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      });
      const response = await api.get(`/products?${params.toString()}`);
      setProducts(response.data.data);
      setMeta(response.data.meta);
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1, meta.limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshSignal]);

  const handlePageChange = (direction) => {
    const nextPage = meta.page + direction;
    if (nextPage < 1 || nextPage > meta.totalPages) return;
    fetchProducts(nextPage, meta.limit);
  };

  const handleLimitChange = (e) => {
    const newLimit = Number(e.target.value);
    fetchProducts(1, newLimit);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <small className="text-muted">Tổng {meta.total} sản phẩm</small>
        </div>
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="pageSize" className="form-label mb-0 text-muted small">Hiển thị</label>
          <select
            id="pageSize"
            className="form-select form-select-sm"
            style={{ width: '80px' }}
            value={meta.limit}
            onChange={handleLimitChange}
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th style={{ width: '5%' }}>#</th>
              <th style={{ width: '30%' }}>Sản phẩm</th>
              <th style={{ width: '15%' }}>Thương hiệu</th>
              <th style={{ width: '15%' }}>Danh mục</th>
              <th style={{ width: '10%' }}>Giới tính</th>
              <th style={{ width: '10%' }}>Xuất xứ</th>
              <th style={{ width: '10%' }}>Trạng thái</th>
              <th className="text-end" style={{ width: '5%' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: meta.limit }).map((_, idx) => (
                <tr key={`skeleton-${idx}`}>
                  <td colSpan="7">
                    <div className="placeholder-glow">
                      <span className="placeholder col-12" />
                    </div>
                  </td>
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center text-muted py-5">
                  <div className="d-flex flex-column align-items-center">
                    <Package size={48} className="mb-2 text-muted" />
                    <p className="mb-0">Chưa có sản phẩm nào.</p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((product, index) => (
                <tr key={product._id || product.id}>
                  <td className="text-muted">
                    {(meta.page - 1) * meta.limit + index + 1}
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      {product.images?.[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="rounded"
                          style={{ 
                            width: '50px', 
                            height: '50px', 
                            objectFit: 'cover',
                            border: '2px solid #f3f4f6'
                          }}
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                      <div>
                        <div className="fw-bold text-dark">{product.name}</div>
                        <small className="text-muted">{getAttributeValue(product.attributes?.concentration) || 'N/A'}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="text-dark">{getAttributeValue(product.attributes?.brand) || 'N/A'}</span>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      {product.category?.name || 'Chưa phân loại'}
                    </span>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      {getAttributeValue(product.attributes?.gender) || 'Unisex'}
                    </span>
                  </td>
                  <td className="text-muted">
                    {getAttributeValue(product.attributes?.origin) || 'Không rõ'}
                  </td>
                  <td>
                    <span className={`badge ${product.isActive ? 'bg-success' : 'bg-secondary'}`}>
                      {product.isActive ? '● Hiển thị' : '○ Ẩn'}
                    </span>
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary d-flex align-items-center justify-content-center"
                      onClick={() => onEdit && onEdit(product)}
                      title="Chỉnh sửa sản phẩm"
                    >
                      <PencilLine size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2">
        <button
          className="btn btn-outline-secondary"
          onClick={() => handlePageChange(-1)}
          disabled={meta.page <= 1 || loading}
        >
          ← Trang trước
        </button>
        <div className="d-flex align-items-center gap-2">
          <span className="text-muted small">
            Trang {meta.page} / {meta.totalPages}
          </span>
          <span className="text-muted small">
            • Hiển thị {products.length} / {meta.total}
          </span>
        </div>
        <button
          className="btn btn-outline-secondary"
          onClick={() => handlePageChange(1)}
          disabled={meta.page >= meta.totalPages || loading}
        >
          Trang sau →
        </button>
      </div>
    </div>
  );
}


