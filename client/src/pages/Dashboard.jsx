import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Package, LogOut } from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import Navigation from '../components/Navigation';

export default function Dashboard() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleManageProducts = () => {
    navigate('/admin/products');
  };

  const isAdmin = user?.role === 'admin';

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-5">
        <div className="glass-card p-4 mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="card-title mb-0">Tài khoản của tôi</h2>
              <button className="btn btn-outline-danger d-flex align-items-center gap-2" onClick={handleLogout}>
                <LogOut size={18} />
                <span>Đăng xuất</span>
              </button>
            </div>
            
            <div className="alert alert-success" role="alert">
              <h4 className="alert-heading">Chào mừng, {user?.username || user?.email}!</h4>
              <p className="mb-0">Bạn đã đăng nhập thành công.</p>
            </div>

            <div className="card mb-4">
              <div className="card-body">
                <h5 className="card-title">Thông tin tài khoản</h5>
                <p className="card-text">
                  <strong>Email:</strong> {user?.email}<br />
                  <strong>Tên người dùng:</strong> {user?.username || 'N/A'}<br />
                  <strong>ID:</strong> {user?.id}<br />
                  <strong>Quyền hạn:</strong> {isAdmin ? 'Quản trị viên' : 'Người dùng'}
                </p>
              </div>
            </div>

            {isAdmin && (
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">Quản lý Admin</h5>
                  <p className="text-muted mb-3">Truy cập các tính năng quản trị</p>
                  <div className="d-flex flex-wrap gap-2">
                    <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleManageProducts}>
                      <Package size={18} />
                      <span>Quản lý sản phẩm</span>
                    </button>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => navigate('/admin/categories')}
                    >
                      Quản lý danh mục
                    </button>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => navigate('/admin/attributes')}
                    >
                      Quản lý thuộc tính
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

