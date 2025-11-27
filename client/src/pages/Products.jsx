import { useEffect, useState } from 'react';
import { Search, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import ProductList from '../components/ProductList';
import Navigation from '../components/Navigation';
import api from '../utils/api';

export default function Products() {
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  
  // Attributes states for filters
  const [brands, setBrands] = useState([]);
  const [genders, setGenders] = useState([]);
  const [origins, setOrigins] = useState([]);
  const [concentrations, setConcentrations] = useState([]);
  const [perfumers, setPerfumers] = useState([]);
  const [scentGroups, setScentGroups] = useState([]);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedOrigin, setSelectedOrigin] = useState('');
  const [selectedConcentration, setSelectedConcentration] = useState('');
  const [selectedPerfumer, setSelectedPerfumer] = useState('');
  const [selectedScentGroup, setSelectedScentGroup] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [hasPromotion, setHasPromotion] = useState(false);
  const [minViews, setMinViews] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data);
      } catch (err) {
        setCategoryError('Không thể tải danh mục');
      }
    };
    
    const fetchAttributes = async () => {
      try {
        const attributeTypes = ['brand', 'gender', 'origin', 'concentration', 'perfumer', 'scentGroup'];
        const [brandsRes, gendersRes, originsRes, concentrationsRes, perfumersRes, scentGroupsRes] = await Promise.all(
          attributeTypes.map(type => api.get(`/attributes/${type}`).catch(() => ({ data: [] })))
        );
        
        setBrands(brandsRes.data || []);
        setGenders(gendersRes.data || []);
        setOrigins(originsRes.data || []);
        setConcentrations(concentrationsRes.data || []);
        setPerfumers(perfumersRes.data || []);
        setScentGroups(scentGroupsRes.data || []);
      } catch (err) {
        console.error('Error fetching attributes:', err);
      }
    };
    
    fetchCategories();
    fetchAttributes();
  }, []);

  const handleSearch = () => {
    setRefreshSignal(prev => prev + 1);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedGender('');
    setSelectedOrigin('');
    setSelectedConcentration('');
    setSelectedPerfumer('');
    setSelectedScentGroup('');
    setMinPrice('');
    setMaxPrice('');
    setHasPromotion(false);
    setMinViews('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setRefreshSignal(prev => prev + 1);
  };

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4 mb-4">
          <div className="text-center mb-4">
            <h2 className="mb-2" style={{ color: '#e91e63', fontWeight: 700 }}>
              Bộ sưu tập nước hoa cao cấp
            </h2>
            <p className="text-muted">Khám phá hương thơm hoàn hảo cho riêng bạn</p>
          </div>
        </div>

        <div className="glass-card p-4">
          {/* Search Bar */}
          <div className="mb-4">
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Tìm kiếm sản phẩm (tên, thương hiệu, mô tả)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button
                className="btn btn-primary d-flex align-items-center gap-2"
                type="button"
                onClick={handleSearch}
              >
                <Search size={18} />
                <span>Tìm kiếm</span>
              </button>
            </div>
          </div>

          {/* Filter Toggle */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Danh sách sản phẩm</h4>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={() => setShowFilters(!showFilters)}
              >
                {showFilters ? (
                  <>
                    <ChevronDown size={16} />
                    <span>Ẩn bộ lọc</span>
                  </>
                ) : (
                  <>
                    <ChevronRight size={16} />
                    <span>Hiện bộ lọc</span>
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                onClick={handleResetFilters}
              >
                <RotateCcw size={16} />
                <span>Đặt lại</span>
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="glass-card p-3 mb-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label small">Danh mục</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="">Tất cả danh mục</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Thương hiệu</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                  >
                    <option value="">Tất cả thương hiệu</option>
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Giới tính</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                  >
                    <option value="">Tất cả</option>
                    {genders.map((gender) => (
                      <option key={gender._id} value={gender._id}>
                        {gender.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Xuất xứ</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedOrigin}
                    onChange={(e) => setSelectedOrigin(e.target.value)}
                  >
                    <option value="">Tất cả xuất xứ</option>
                    {origins.map((origin) => (
                      <option key={origin._id} value={origin._id}>
                        {origin.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Nồng độ</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedConcentration}
                    onChange={(e) => setSelectedConcentration(e.target.value)}
                  >
                    <option value="">Tất cả nồng độ</option>
                    {concentrations.map((concentration) => (
                      <option key={concentration._id} value={concentration._id}>
                        {concentration.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Nhà điều chế</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedPerfumer}
                    onChange={(e) => setSelectedPerfumer(e.target.value)}
                  >
                    <option value="">Tất cả nhà điều chế</option>
                    {perfumers.map((perfumer) => (
                      <option key={perfumer._id} value={perfumer._id}>
                        {perfumer.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Nhóm hương</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedScentGroup}
                    onChange={(e) => setSelectedScentGroup(e.target.value)}
                  >
                    <option value="">Tất cả nhóm hương</option>
                    {scentGroups.map((scentGroup) => (
                      <option key={scentGroup._id} value={scentGroup._id}>
                        {scentGroup.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Giá từ (VNĐ)</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Giá tối thiểu"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Giá đến (VNĐ)</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Giá tối đa"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Lượt xem tối thiểu</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="0"
                    value={minViews}
                    onChange={(e) => setMinViews(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Sắp xếp theo</label>
                  <select
                    className="form-select form-select-sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="createdAt">Mới nhất</option>
                    <option value="price">Giá</option>
                    <option value="views">Lượt xem</option>
                    <option value="name">Tên</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Thứ tự</label>
                  <select
                    className="form-select form-select-sm"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                  >
                    <option value="desc">Giảm dần</option>
                    <option value="asc">Tăng dần</option>
                  </select>
                </div>
                <div className="col-md-3 d-flex align-items-end">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="hasPromotion"
                      checked={hasPromotion}
                      onChange={(e) => setHasPromotion(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="hasPromotion">
                      Chỉ sản phẩm khuyến mãi
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {categoryError && (
            <div className="alert alert-warning py-2" role="alert">
              {categoryError}
            </div>
          )}
          
          <ProductList
            refreshSignal={refreshSignal}
            categoryId={selectedCategory}
            search={searchTerm}
            brand={selectedBrand}
            gender={selectedGender}
            origin={selectedOrigin}
            concentration={selectedConcentration}
            perfumer={selectedPerfumer}
            scentGroup={selectedScentGroup}
            minPrice={minPrice}
            maxPrice={maxPrice}
            hasPromotion={hasPromotion}
            minViews={minViews}
            sortBy={sortBy}
            sortOrder={sortOrder}
          />
        </div>
      </div>
    </div>
  );
}

