"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  List, 
  Grid, 
  Filter, 
  SlidersHorizontal, 
  Sparkles,
  Heart,
  ShoppingCart,
  Eye,
  ChevronLeft,
  ChevronRight,
  Star,
  Zap,
  Crown,
  Gem,
  Palette,
  MoreHorizontal
} from "lucide-react";
import ProductCard from "../_components/ProductCard";
import { getAllProduct_PG } from "../api/apiProduct";
import { getCategories } from "../api/apiCategory";

export default function ProductListPage() {
  const [viewMode, setViewMode] = useState("grid");
  const [filters, setFilters] = useState({
    category: "all",
    price: "all",
    status: "all",
    rating: "all",
  });
  const [sort, setSort] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const itemsPerPage = 8;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState(new Set());
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: itemsPerPage,
    total: 0,
    total_pages: 1,
    from: 0,
    to: 0
  });

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ----- FETCH DATA -----
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsData, catsData] = await Promise.all([
          getAllProduct_PG(itemsPerPage, currentPage),
          getCategories(),
        ]);

        const categoriesArray = catsData.data || [];
        
        // Map products với category info
        const mappedProducts = productsData.products.map((p) => {
          const cat = categoriesArray.find((c) => c.id === p.category_id);
          return {
            ...p,
            categoryName: cat ? cat.name : "Khác",
            categorySlug: cat ? cat.slug : "",
            rating: Math.random() * 2 + 3, // 3-5 sao
            reviewCount: Math.floor(Math.random() * 100) + 10,
            isFeatured: Math.random() > 0.8,
            isNew: Math.random() > 0.6,
            isPremium: Math.random() > 0.9,
            tags: ['Thân thiện', 'Dễ thương', 'Khỏe mạnh'].slice(0, Math.floor(Math.random() * 3) + 1),
            created_at: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString()
          };
        });

        setProducts(mappedProducts);
        setPagination(productsData.pagination);
        setCategories(categoriesArray);
      } catch (error) {
        console.error("❌ Lỗi fetch data:", error);
        setProducts([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentPage]); // Refetch khi currentPage thay đổi

  // ----- FILTER & SORT CLIENT SIDE -----
  const { filteredProducts, productStats } = useMemo(() => {
    const filtered = products.filter((p) => {
      if (filters.category !== "all" && p.category_id !== Number(filters.category)) return false;
      if (filters.price === "lt500" && p.price >= 500000) return false;
      if (filters.price === "500-2000" && (p.price < 500000 || p.price > 2000000)) return false;
      if (filters.price === "gt2000" && p.price <= 2000000) return false;
      if (filters.status === "sale" && (!p.oldPrice || p.oldPrice <= p.price)) return false;
      if (filters.status === "out" && p.qty > 0) return false;
      if (filters.rating !== "all" && p.rating < Number(filters.rating)) return false;
      return true;
    });

    filtered.sort((a, b) => {
      switch (sort) {
        case "newest": return new Date(b.created_at) - new Date(a.created_at);
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "discount": return (b.oldPrice - b.price) - (a.oldPrice - a.price);
        case "rating": return b.rating - a.rating;
        case "popular": return b.reviewCount - a.reviewCount;
        default: return 0;
      }
    });

    const stats = {
      total: pagination.total, // Sử dụng total từ server
      onSale: filtered.filter(p => p.oldPrice > p.price).length,
      newArrivals: filtered.filter(p => p.isNew).length,
      premium: filtered.filter(p => p.isPremium).length
    };

    return { filteredProducts: filtered, productStats: stats };
  }, [products, filters, sort, pagination.total]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sort]);

  // Generate pagination range with ellipsis
  const getPaginationRange = () => {
    const totalPages = pagination.total_pages;
    if (totalPages <= 1) return [1];

    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  // ----- LOADING STATE -----
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-gradient-to-r from-purple-500 to-pink-500 border-t-transparent mx-auto mb-6"></div>
            <p className="text-gray-600 font-medium text-lg">Đang tải bộ sưu tập cao cấp...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/30">
      {/* FLOATING NAVIGATION */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="bg-white/90 backdrop-blur-xl border-b border-gray-200/50">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex bg-white/80 rounded-2xl p-1 shadow-inner">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-3 rounded-xl transition-all duration-300 ${
                      viewMode === "grid"
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <Grid size={20} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-3 rounded-xl transition-all duration-300 ${
                      viewMode === "list"
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <List size={20} />
                  </button>
                </div>
                <span className="text-sm text-gray-600">
                  <span className="font-bold text-purple-600">{pagination.total}</span> sản phẩm
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl px-4 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="popular">Phổ biến</option>
                  <option value="price-asc">Giá thấp → cao</option>
                  <option value="price-desc">Giá cao → thấp</option>
                  <option value="rating">Đánh giá cao</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HERO SECTION */}
      <div className="relative bg-gradient-to-br from-purple-900 via-purple-700 to-pink-600 pt-20 pb-32 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-400/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 text-center">
          {/* Premium Badge */}
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-amber-500 text-amber-900 px-6 py-3 rounded-2xl mb-8 shadow-2xl border border-amber-300/50">
            <Crown size={20} className="fill-amber-900" />
            <span className="font-bold text-sm uppercase tracking-wider">Bộ Sưu Tập Cao Cấp</span>
            <Gem size={16} className="fill-amber-900" />
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Thiên Đường
            <span className="block bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
              Thú Cưng
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed mb-8 font-light">
            Nơi hội tụ những thiên thần bốn chân đẳng cấp, 
            mang đến niềm hạnh phúc trọn vẹn cho gia đình bạn
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-8 mt-12">
            {[
              { value: productStats.total, label: 'Tổng Sản Phẩm', icon: Zap },
              { value: productStats.onSale, label: 'Đang Giảm Giá', icon: Sparkles },
              { value: productStats.newArrivals, label: 'Mới Về', icon: Crown },
              { value: productStats.premium, label: 'Cao Cấp', icon: Gem }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                  <stat.icon size={24} className="text-yellow-300 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-white/70 text-sm">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 -mt-20 relative z-10">
        {/* CONTROL BAR */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 mb-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* LEFT: Controls */}
            <div className="flex items-center gap-6">
              {/* View Mode */}
              <div className="flex bg-gray-100/80 rounded-2xl p-2">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-3 rounded-xl transition-all duration-300 ${
                    viewMode === "grid"
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                      : "text-gray-500 hover:text-gray-700 hover:bg-white"
                  }`}
                >
                  <Grid size={20} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-3 rounded-xl transition-all duration-300 ${
                    viewMode === "list"
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                      : "text-gray-500 hover:text-gray-700 hover:bg-white"
                  }`}
                >
                  <List size={20} />
                </button>
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105 group"
              >
                <SlidersHorizontal size={20} className="group-hover:rotate-90 transition-transform" />
                <span className="font-semibold">Bộ Lọc Thông Minh</span>
              </button>
            </div>

            {/* RIGHT: Sort & Pagination Info */}
            <div className="flex items-center gap-6">
              {/* Pagination Info */}
              <div className="hidden sm:block text-sm text-gray-600 bg-white/80 rounded-2xl px-4 py-2">
                <span className="font-bold text-purple-600">
                  {pagination.from}-{pagination.to}
                </span>
                <span> / </span>
                <span className="font-bold">{pagination.total}</span>
                <span> sản phẩm</span>
              </div>

              {/* Sort */}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-white border border-gray-200 rounded-2xl px-5 py-3 text-gray-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 shadow-lg"
              >
                <option value="newest">🆕 Mới nhất</option>
                <option value="popular">🔥 Phổ biến</option>
                <option value="price-asc">💰 Giá thấp → cao</option>
                <option value="price-desc">💎 Giá cao → thấp</option>
                <option value="rating">⭐ Đánh giá cao</option>
                <option value="discount">🎁 Giảm giá nhiều</option>
              </select>
            </div>
          </div>

          {/* ADVANCED FILTER PANEL */}
          {isFilterOpen && (
            <div className="mt-8 pt-8 border-t border-gray-200/50 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className=" text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                    <Palette size={16} />
                    Danh Mục
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-purple-500 transition-all duration-300 shadow-lg"
                  >
                    <option value="all">🎯 Tất cả danh mục</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">💰 Mức Giá</label>
                  <select
                    value={filters.price}
                    onChange={(e) => setFilters({ ...filters, price: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-purple-500 transition-all duration-300 shadow-lg"
                  >
                    <option value="all">💎 Tất cả giá</option>
                    <option value="lt500">🐾 Dưới 500k</option>
                    <option value="500-2000">🌟 500k - 2 triệu</option>
                    <option value="gt2000">👑 Trên 2 triệu</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">🎁 Tình Trạng</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-purple-500 transition-all duration-300 shadow-lg"
                  >
                    <option value="all">🌈 Tất cả</option>
                    <option value="sale">🎉 Đang giảm giá</option>
                    <option value="out">⏳ Sắp về hàng</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">⭐ Đánh Giá</label>
                  <select
                    value={filters.rating}
                    onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-purple-500 transition-all duration-300 shadow-lg"
                  >
                    <option value="all">Tất cả sao</option>
                    <option value="4">4⭐ trở lên</option>
                    <option value="4.5">4.5⭐ trở lên</option>
                    <option value="5">5⭐ hoàn hảo</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* PRODUCTS GRID */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-r from-purple-100 to-pink-100 rounded-3xl flex items-center justify-center shadow-2xl">
              <Filter size={48} className="text-purple-500" />
            </div>
            <h3 className="text-3xl font-black text-gray-900 mb-4">Không tìm thấy sản phẩm phù hợp</h3>
            <p className="text-gray-600 text-lg max-w-md mx-auto mb-8">
              Hãy thử điều chỉnh bộ lọc để khám phá thêm nhiều thiên thần đáng yêu
            </p>
            <button
              onClick={() => {
                setFilters({ category: "all", price: "all", status: "all", rating: "all" });
                setIsFilterOpen(true);
              }}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-bold hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              🔄 Đặt lại bộ lọc
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <div key={product.slug} className="group">
                <ProductCard
                  id={product.id}
                  images={product.images}
                  name={product.name}
                  price={product.price}
                  oldPrice={product.oldPrice}
                  slug={product.slug}
                  attributes={product.attributes || []}
                  hasAttributes={product.hasAttributes || false}
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  isFeatured={product.isFeatured}
                  isNew={product.isNew}
                  isPremium={product.isPremium}
                  tags={product.tags}
                />
              </div>
            ))}
          </div>
        ) : (
          /* LUXURY LIST VIEW */
          <div className="flex flex-col gap-8">
            {filteredProducts.map((product) => (
              <div
                key={product.slug}
                className="group bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 hover:shadow-3xl transition-all duration-700 overflow-hidden hover:scale-[1.02]"
              >
                <div className="flex flex-col xl:flex-row">
                  {/* Premium Image Section */}
                  <div className="relative xl:w-96 h-96 xl:h-auto overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 z-10"></div>
                    <img
                      src={product.images[0] || "/images/no-image.png"}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                    
                    {/* Premium Badges */}
                    <div className="absolute top-6 left-6 flex flex-col gap-3">
                      {product.isNew && (
                        <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-black px-4 py-2 rounded-2xl shadow-2xl border border-emerald-300/50 uppercase tracking-wide">
                          🆕 Mới Về
                        </span>
                      )}
                      {product.isFeatured && (
                        <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-black px-4 py-2 rounded-2xl shadow-2xl border border-purple-300/50 uppercase tracking-wide">
                          ⭐ Nổi Bật
                        </span>
                      )}
                      {product.isPremium && (
                        <span className="bg-gradient-to-r from-amber-500 to-yellow-500 text-amber-900 text-xs font-black px-4 py-2 rounded-2xl shadow-2xl border border-amber-300/50 uppercase tracking-wide">
                          👑 Cao Cấp
                        </span>
                      )}
                    </div>

                    {/* Discount Badge */}
                    {product.oldPrice > product.price && (
                      <span className="absolute top-6 right-6 bg-gradient-to-r from-rose-600 to-pink-600 text-white text-sm font-black px-4 py-3 rounded-2xl shadow-2xl border border-rose-300/50">
                        -{Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Luxury Content Section */}
                  <div className="flex-1 p-8 xl:p-10">
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        {/* Category & Rating */}
                        <div className="flex items-center justify-between mb-6">
                          <span className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-4 py-2 rounded-2xl font-bold text-sm border border-purple-200">
                            {product.categoryName}
                          </span>
                          <div className="flex items-center gap-2 bg-white/80 rounded-2xl px-4 py-2 shadow-lg">
                            <Star size={18} className="fill-yellow-400 text-yellow-400" />
                            <span className="font-bold text-gray-900">{product.rating.toFixed(1)}</span>
                            <span className="text-gray-500 text-sm">({product.reviewCount})</span>
                          </div>
                        </div>
                        
                        {/* Title */}
                        <h3 className="text-3xl font-black text-gray-900 mb-6 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-pink-600 group-hover:bg-clip-text transition-all duration-500 leading-tight">
                          {product.name}
                        </h3>

                        {/* Tags */}
                        {product.tags && product.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-6">
                            {product.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="bg-gradient-to-r from-blue-50 to-cyan-50 text-cyan-700 text-sm px-3 py-2 rounded-xl border border-cyan-200 font-medium"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Attributes */}
                        {product.attributes && product.attributes.length > 0 && (
                          <div className="flex flex-wrap gap-3 mb-8">
                            {product.attributes.slice(0, 4).map((attr, index) => (
                              <span
                                key={index}
                                className="bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 text-sm px-4 py-2 rounded-xl border border-purple-200 font-medium shadow-sm"
                              >
                                {attr.value}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Description */}
                        <p className="text-gray-600 leading-relaxed text-lg mb-8 font-light">
                          Thiên thần bốn chân hoàn hảo với tính cách thân thiện, 
                          thông minh và tràn đầy năng lượng tích cực. 
                          Sẵn sàng mang đến những giây phút hạnh phúc vô giá cho gia đình bạn.
                        </p>
                      </div>

                      {/* Price & Actions */}
                      <div className="flex items-center justify-between pt-8 border-t border-gray-200/50">
                        <div className="flex items-center gap-6">
                          <div className="flex flex-col">
                            <span className="text-4xl font-black bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                              {product.price.toLocaleString("vi-VN")}₫
                            </span>
                            {product.oldPrice > product.price && (
                              <span className="line-through text-gray-400 text-xl font-bold">
                                {product.oldPrice.toLocaleString("vi-VN")}₫
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => {
                              const newFavorites = new Set(favorites);
                              if (newFavorites.has(product.id)) {
                                newFavorites.delete(product.id);
                              } else {
                                newFavorites.add(product.id);
                              }
                              setFavorites(newFavorites);
                            }}
                            className={`p-4 rounded-2xl transition-all duration-300 group/heart ${
                              favorites.has(product.id) 
                                ? 'bg-rose-50 text-rose-500 shadow-lg' 
                                : 'bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-500'
                            }`}
                          >
                            <Heart 
                              size={24} 
                              className={favorites.has(product.id) ? 'fill-rose-500' : ''} 
                            />
                          </button>
                          
                          <button className="flex items-center gap-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105 group/cart">
                            <ShoppingCart size={22} className="group-hover/cart:scale-110 transition-transform" />
                            <span className="font-bold text-lg">Thêm Giỏ</span>
                          </button>
                          
                          <a
                            href={`/san-pham/${product.slug}`}
                            className="flex items-center gap-3 border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-2xl hover:bg-purple-600 hover:text-white transition-all duration-300 font-bold text-lg group/details"
                          >
                            <Eye size={22} className="group-hover/details:scale-110 transition-transform" />
                            Chi Tiết
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PREMIUM PAGINATION - HIỆN KHI CÓ NHIỀU TRANG */}
        {pagination.total_pages > 1 && (
          <div className="mt-20">
            {/* Pagination Info */}
            <div className="text-center mb-8">
              <p className="text-gray-600 text-lg">
                Hiển thị <span className="font-bold text-purple-600">
                  {pagination.from}-{pagination.to}
                </span> trong tổng số <span className="font-bold text-purple-600">{pagination.total}</span> sản phẩm
              </p>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              {/* Previous Button */}
              <button
                onClick={() => {
                  setCurrentPage(prev => Math.max(prev - 1, 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                disabled={currentPage === 1}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl border-2 border-gray-300 text-gray-600 hover:bg-white hover:shadow-2xl disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 font-bold hover:border-purple-500 hover:text-purple-600 min-w-[160px] justify-center"
              >
                <ChevronLeft size={20} />
                <span>Trang Trước</span>
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-2 flex-wrap justify-center">
                {getPaginationRange().map((pageNum, index) => (
                  pageNum === '...' ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-4 py-4 text-gray-400 font-bold"
                    >
                      <MoreHorizontal size={20} />
                    </span>
                  ) : (
                    <button
                      key={pageNum}
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`px-6 py-4 rounded-2xl font-bold transition-all duration-300 min-w-[60px] ${
                        currentPage === pageNum
                          ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-2xl scale-105"
                          : "bg-white border-2 border-gray-200 text-gray-600 hover:shadow-xl hover:border-purple-500 hover:text-purple-600"
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={() => {
                  setCurrentPage(prev => Math.min(prev + 1, pagination.total_pages));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                disabled={currentPage === pagination.total_pages}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl border-2 border-gray-300 text-gray-600 hover:bg-white hover:shadow-2xl disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 font-bold hover:border-purple-500 hover:text-purple-600 min-w-[160px] justify-center"
              >
                <span>Trang Sau</span>
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Quick Page Jumper */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <span className="text-gray-600 font-medium">Đến trang:</span>
              <div className="flex items-center gap-2 bg-white rounded-2xl border-2 border-gray-200 px-4 py-2">
                <input
                  type="number"
                  min="1"
                  max={pagination.total_pages}
                  value={currentPage}
                  onChange={(e) => {
                    const page = parseInt(e.target.value);
                    if (page >= 1 && page <= pagination.total_pages) {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="w-16 text-center bg-transparent outline-none font-bold text-purple-600"
                />
                <span className="text-gray-400">/ {pagination.total_pages}</span>
              </div>
              <button
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-2xl font-bold hover:shadow-lg transition-all duration-300"
              >
                Đi
              </button>
            </div>
          </div>
        )}
      </div>

      {/* LUXURY FOOTER CTA */}
      <div className="relative bg-gradient-to-br from-purple-900 via-purple-800 to-pink-700 mt-32 py-24 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto text-center px-4">
          <Crown size={48} className="text-yellow-300 mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            Sẵn Sàng Đón Thiên Thần?
          </h2>
          <p className="text-xl text-purple-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            Đội ngũ chuyên gia của chúng tôi sẵn sàng tư vấn 
            để bạn tìm được người bạn đồng hành hoàn hảo nhất
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gradient-to-r from-yellow-400 to-amber-500 text-amber-900 px-12 py-5 rounded-2xl font-black text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-2 border-amber-300/50">
              👑 Đặt Lịch Tư Vấn VIP
            </button>
            <button className="bg-white/10 backdrop-blur-sm text-white px-12 py-5 rounded-2xl font-bold text-lg hover:bg-white/20 transition-all duration-300 border-2 border-white/20">
              💬 Chat Ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}