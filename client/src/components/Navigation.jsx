import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Flower2, LayoutDashboard, LogOut, Package, ChevronDown } from 'lucide-react';
import { logout } from '../store/slices/authSlice';

export default function Navigation() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center" to="/products" style={{ color: '#e91e63' }}>
          <Flower2 size={28} className="me-2" />
          Perfume Store
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item">
              <Link className="nav-link" to="/products">
                Sản phẩm
              </Link>
            </li>
            {!isAuthenticated ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Đăng nhập
                  </Link>
                </li>
                <li className="nav-item ms-2">
                  <Link className="btn btn-primary btn-sm" to="/register">
                    Đăng ký
                  </Link>
                </li>
              </>
            ) : (
              <>
                {isAdmin && (
                  <li className="nav-item">
                    <Link className="nav-link d-flex align-items-center gap-2" to="/dashboard">
                      <LayoutDashboard size={18} />
                      <span>Quản lý</span>
                    </Link>
                  </li>
                )}
                <li className="nav-item dropdown d-flex align-items-center gap-2">
                  <Link
                    className="nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-light"
                    to="/dashboard"
                    style={{ border: '1px solid rgba(233, 30, 99, 0.15)' }}
                  >
                    {user?.picture && (
                      <img
                        src={user.picture}
                        alt={user.username || user.email}
                        className="rounded-circle"
                        style={{ width: '28px', height: '28px', objectFit: 'cover' }}
                      />
                    )}
                    <span className="fw-semibold" style={{ color: '#b91c1c', fontSize: '0.9rem' }}>
                      {user?.username || user?.email?.split('@')[0]}
                    </span>
                  </Link>
                  <button
                    className="btn btn-sm btn-link text-decoration-none text-muted dropdown-toggle"
                    id="navbarDropdown"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    type="button"
                    style={{ boxShadow: 'none' }}
                  >
                    <ChevronDown size={18} />
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                    {isAdmin && (
                      <>
                        <li><hr className="dropdown-divider" /></li>
                        <li>
                          <Link className="dropdown-item d-flex align-items-center gap-2" to="/admin/products">
                            <Package size={18} />
                            <span>Quản lý sản phẩm</span>
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item d-flex align-items-center gap-2" to="/admin/categories">
                            <Package size={18} />
                            <span>Quản lý danh mục</span>
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item d-flex align-items-center gap-2" to="/admin/attributes">
                            <Package size={18} />
                            <span>Quản lý thuộc tính</span>
                          </Link>
                        </li>
                      </>
                    )}
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item text-danger d-flex align-items-center gap-2" onClick={handleLogout}>
                        <LogOut size={18} />
                        <span>Đăng xuất</span>
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

