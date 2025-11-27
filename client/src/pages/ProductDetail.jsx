import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getAttributeValue, formatPrice, calculateFinalPrice } from '../utils/productUtils';
import api from '../utils/api';
import Navigation from '../components/Navigation';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setSelectedImageIndex(0); // Reset image index when fetching new product
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Không tìm thấy sản phẩm');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/products');
    }
  };

  if (loading) {
    return (
      <div className="app-gradient-bg min-vh-100">
        <Navigation />
        <div className="container mt-5">
          <div className="placeholder-glow">
            <div className="placeholder col-6 mb-3" style={{ height: '32px' }} />
            <div className="placeholder col-12 mb-3" style={{ height: '400px' }} />
            <div className="placeholder col-8 mb-2" />
            <div className="placeholder col-10 mb-2" />
            <div className="placeholder col-9 mb-2" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="app-gradient-bg min-vh-100">
        <Navigation />
        <div className="container mt-5">
          <div className="alert alert-danger" role="alert">
            {error || 'Không tìm thấy sản phẩm'}
          </div>
          <button className="btn btn-outline-primary" onClick={handleBack}>
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  const images = product?.images || [];
  const mainImage = images[selectedImageIndex] || images[0];
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const promotion = product?.promotion;
  const hasPromotion = promotion?.isActive;

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container mt-4 product-detail-page">
      <button className="btn btn-link ps-0 mb-3" onClick={handleBack} style={{ color: '#e91e63' }}>
        ← Quay lại
      </button>
      <div className="row g-4">
        <div className="col-md-5">
          <div style={{ maxWidth: '100%', overflow: 'hidden' }}>
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.name}
                className="img-fluid rounded shadow-sm"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            ) : (
              <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: '400px' }}>
                Không có ảnh
              </div>
            )}
            {images.length > 1 && (
              <div className="d-flex gap-2 mt-3 flex-wrap">
                {images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className={`rounded border ${selectedImageIndex === idx ? 'border-primary border-3' : ''}`}
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover',
                      maxWidth: '100%',
                      cursor: 'pointer',
                      opacity: selectedImageIndex === idx ? 1 : 0.7,
                      transition: 'all 0.2s ease'
                    }}
                    onClick={() => setSelectedImageIndex(idx)}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    onMouseEnter={(e) => {
                      if (selectedImageIndex !== idx) {
                        e.currentTarget.style.opacity = '0.9';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedImageIndex !== idx) {
                        e.currentTarget.style.opacity = '0.7';
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="col-md-7">
          <div style={{ maxWidth: '100%', overflow: 'hidden' }}>
            <h2>{product.name}</h2>
            <p className="text-muted mb-4" style={{ fontSize: '1.25rem', fontWeight: 500 }}>
              {getAttributeValue(product.attributes?.brand)}
            </p>

            <div className="product-info-item">
              <strong>Danh mục:</strong>
              <span>{product.category?.name || 'Chưa phân loại'}</span>
            </div>

            <div className="product-info-item">
              <strong>Giới tính:</strong> 
              <span>{getAttributeValue(product.attributes?.gender) || 'Unisex'}</span>
            </div>
            <div className="product-info-item">
              <strong>Phong cách:</strong> 
              <span>{product.attributes?.style || 'Đa dạng'}</span>
            </div>
            <div className="product-info-item">
              <strong>Nồng độ:</strong> 
              <span>{getAttributeValue(product.attributes?.concentration) || 'N/A'}</span>
            </div>
            <div className="product-info-item">
              <strong>Xuất xứ:</strong> 
              <span>{getAttributeValue(product.attributes?.origin) || 'Không rõ'}</span>
            </div>
            {product.attributes?.scentGroup && (
              <div className="product-info-item">
                <strong>Nhóm hương:</strong> 
                <span>{getAttributeValue(product.attributes.scentGroup)}</span>
              </div>
            )}

            {variants.length > 0 && (
              <div className="mt-4">
                <h5 className="mb-3">Các biến thể &amp; giá</h5>
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead>
                      <tr>
                        <th style={{ width: '35%' }}>Dung tích</th>
                        <th style={{ width: '30%' }}>Giá niêm yết</th>
                        {hasPromotion && <th style={{ width: '35%' }}>Giá sau khuyến mãi</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {variants.map((variant, index) => {
                        const basePrice = variant.price || 0;
                        const finalPrice = hasPromotion ? calculateFinalPrice(basePrice, promotion) : basePrice;
                        return (
                          <tr key={`${variant.volume}-${index}`}>
                            <td className="fw-semibold">{variant.volume}</td>
                            <td>
                              {hasPromotion ? (
                                <span className="text-muted text-decoration-line-through">
                                  {formatPrice(basePrice)}
                                </span>
                              ) : (
                                <span className="fw-semibold">{formatPrice(basePrice)}</span>
                              )}
                            </td>
                            {hasPromotion && (
                              <td>
                                <span className="fw-semibold text-danger">{formatPrice(finalPrice)}</span>
                                {promotion.discountPercent > 0 && (
                                  <span className="badge bg-danger-subtle text-danger ms-2">
                                    -{promotion.discountPercent}%
                                  </span>
                                )}
                                {promotion.discountAmount > 0 && promotion.discountPercent === 0 && (
                                  <span className="badge bg-danger-subtle text-danger ms-2">
                                    -{formatPrice(promotion.discountAmount)}
                                  </span>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {product.description && (
              <div className="mt-4">
                <button
                  className="btn btn-link p-0 text-decoration-none d-flex align-items-center gap-2 mb-2"
                  onClick={() => setDescriptionExpanded(!descriptionExpanded)}
                  style={{ color: '#e91e63', fontWeight: 600 }}
                >
                  {descriptionExpanded ? (
                    <>
                      <ChevronUp size={20} />
                      <span>Mô tả sản phẩm</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown size={20} />
                      <span>Mô tả sản phẩm</span>
                    </>
                  )}
                </button>
                {descriptionExpanded && (
                  <div className="product-description" dangerouslySetInnerHTML={{ __html: product.description }} />
                )}
              </div>
            )}

            <Link to="/products" className="btn btn-outline-secondary">
              Về trang sản phẩm
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

