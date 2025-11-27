import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductTable from '../components/ProductTable';
import Navigation from '../components/Navigation';

export default function AdminProducts() {
  const navigate = useNavigate();
  const [refreshSignal, setRefreshSignal] = useState(0);

  const handleAddProduct = () => {
    navigate('/admin/products/new');
  };

  const handleEditProduct = (product) => {
    navigate(`/admin/products/edit/${product._id || product.id}`);
  };

  const handleProductSaved = () => {
    setRefreshSignal((prev) => prev + 1);
  };

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">Quản lý sản phẩm</h2>
              <p className="text-muted mb-0">Thêm, sửa và quản lý tất cả sản phẩm</p>
            </div>
            <button className="btn btn-primary" onClick={handleAddProduct}>
              + Thêm sản phẩm mới
            </button>
          </div>
          <ProductTable
            onEdit={handleEditProduct}
            refreshSignal={refreshSignal}
          />
        </div>
      </div>
    </div>
  );
}

