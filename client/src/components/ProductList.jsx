import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { getAttributeValue, formatPrice, getPriceRange } from '../utils/productUtils';
import api from '../utils/api';

export default function ProductList({ 
  isAdmin = false, 
  onEdit, 
  refreshSignal = 0, 
  categoryId = '',
  search = '',
  brand = '',
  gender = '',
  origin = '',
  concentration = '',
  perfumer = '',
  scentGroup = '',
  minPrice = '',
  maxPrice = '',
  hasPromotion = false,
  minViews = '',
  sortBy = 'createdAt',
  sortOrder = 'desc'
}) {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loadMoreLoading, setLoadMoreLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducts(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshSignal, categoryId, search, brand, gender, origin, concentration, perfumer, scentGroup, minPrice, maxPrice, hasPromotion, minViews, sortBy, sortOrder]);

  const loadProducts = async (pageToLoad = 1, replace = false) => {
    setLoading(true);
    setError('');
    if (replace) {
      setInitialLoading(true);
    } else {
      setLoadMoreLoading(true);
    }
    try {
      const params = new URLSearchParams({
        page: pageToLoad.toString(),
        limit: '6'
      });
      
      if (categoryId) {
        params.append('category', categoryId);
      }
      if (search) {
        params.append('search', search);
      }
      if (brand) {
        params.append('brand', brand);
      }
      if (gender) {
        params.append('gender', gender);
      }
      if (origin) {
        params.append('origin', origin);
      }
      if (concentration) {
        params.append('concentration', concentration);
      }
      if (perfumer) {
        params.append('perfumer', perfumer);
      }
      if (scentGroup) {
        params.append('scentGroup', scentGroup);
      }
      if (minPrice) {
        params.append('minPrice', minPrice);
      }
      if (maxPrice) {
        params.append('maxPrice', maxPrice);
      }
      if (hasPromotion) {
        params.append('hasPromotion', 'true');
      }
      if (minViews) {
        params.append('minViews', minViews);
      }
      if (sortBy) {
        params.append('sortBy', sortBy);
      }
      if (sortOrder) {
        params.append('sortOrder', sortOrder);
      }
      
      const response = await api.get(`/products?${params.toString()}`);
      const { data, meta } = response.data;
      setProducts((prev) => (replace ? data : [...prev, ...data]));
      setPage(meta.page);
      setHasMore(meta.hasMore);
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
      setInitialLoading(false);
      setLoadMoreLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (loadMoreLoading || !hasMore) return;
    loadProducts(page + 1, false);
  };

  const renderCard = (product) => {
    const coverImage = product.images?.[0];
    
    const variants = product.variants || [];
    const promotion = product.promotion;
    const priceRange = getPriceRange(variants);
    const price = priceRange.min;
    const finalPrice = promotion?.isActive 
      ? Math.max(0, price * (1 - (promotion.discountPercent || 0) / 100) - (promotion.discountAmount || 0))
      : price;

    return (
      <div className="col-md-4 mb-4" key={product._id || product.id}>
        <div className="card h-100 shadow-sm">
          {coverImage && (
            <img
              src={coverImage}
              className="card-img-top"
              alt={product.name}
              style={{ height: '200px', objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <div className="card-body d-flex flex-column">
            <h5 className="card-title">{product.name}</h5>
            <p className="text-muted mb-2" style={{ fontWeight: 500 }}>
              {getAttributeValue(product.attributes?.brand)}
            </p>
            <div className="d-flex flex-wrap gap-2 mb-2">
              {product.category?.name && (
                <span className="badge bg-light text-dark border" style={{ fontSize: '0.75rem' }}>
                  {product.category.name}
                </span>
              )}
              <span className="badge bg-light text-dark border" style={{ fontSize: '0.75rem' }}>
                {getAttributeValue(product.attributes?.gender) || 'Unisex'}
              </span>
              <span className="badge bg-light text-dark border" style={{ fontSize: '0.75rem' }}>
                {getAttributeValue(product.attributes?.concentration) || 'N/A'}
              </span>
            </div>
            <div className="mb-2">
              {promotion?.isActive && (
                <div>
                  <span className="text-decoration-line-through text-muted small me-2">
                    {formatPrice(price)}
                  </span>
                  <span className="badge bg-danger small">
                    {promotion.discountPercent > 0 
                      ? `-${promotion.discountPercent}%`
                      : `-${formatPrice(promotion.discountAmount || 0)}`
                    }
                  </span>
                </div>
              )}
              <div className="fw-bold" style={{ color: '#e91e63' }}>
                {priceRange.hasMultiple
                  ? `${formatPrice(priceRange.min)} - ${formatPrice(priceRange.max)}`
                  : formatPrice(Math.max(0, finalPrice))
                }
              </div>
              {variants.length > 1 && (
                <div className="text-muted small">
                  {variants.length} biến thể
                </div>
              )}
            </div>
            <div className="d-flex gap-3 mb-2">
              <span className="text-muted small d-flex align-items-center gap-1">
                <Eye size={14} />
                {product.views || 0} lượt xem
              </span>
            </div>
            <p className="small text-muted flex-grow-1 mb-3">
              {getAttributeValue(product.attributes?.origin) || 'Không rõ'}
            </p>
            <Link
              to={`/products/${product._id || product.id}`}
              className="btn btn-link ps-0 mb-2"
            >
              Xem chi tiết
            </Link>
            {isAdmin && (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm mt-2"
                onClick={() => onEdit && onEdit(product)}
              >
                Chỉnh sửa
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderSkeletonCards = (count) => (
    Array.from({ length: count }).map((_, index) => (
      <div className="col-md-4 mb-4" key={`skeleton-${index}`}>
        <div className="card h-100 shadow-sm placeholder-glow">
          <div
            className="w-100 rounded mb-3 placeholder"
            style={{ height: '200px' }}
          />
          <div className="card-body">
            <p className="placeholder col-8 mb-2" />
            <p className="placeholder col-6 mb-2" />
            <p className="placeholder col-4 mb-2" />
            <p className="placeholder col-10 mb-3" />
            <span className="btn btn-link disabled placeholder col-5" />
          </div>
        </div>
      </div>
    ))
  );

  return (
    <div className="product-list-section">
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row">
        {initialLoading ? renderSkeletonCards(6) : products.map((product) => renderCard(product))}
      </div>

      {loadMoreLoading && !initialLoading && (
        <div className="row">
          {renderSkeletonCards(3)}
        </div>
      )}

      {products.length === 0 && !initialLoading && (
        <div className="alert alert-info" role="alert">
          Chưa có sản phẩm để hiển thị.
        </div>
      )}

      <div className="text-center mt-3">
        {hasMore ? (
          <button
            className="btn btn-outline-secondary"
            onClick={handleLoadMore}
            disabled={loadMoreLoading}
          >
            {loadMoreLoading ? 'Đang tải...' : 'Tải thêm'}
          </button>
        ) : (
          <p className="text-muted">Đã hiển thị tất cả sản phẩm.</p>
        )}
      </div>
    </div>
  );
}

