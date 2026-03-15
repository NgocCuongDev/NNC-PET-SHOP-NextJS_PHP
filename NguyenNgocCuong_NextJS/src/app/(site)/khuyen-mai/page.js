"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Filter, 
  Search, 
  Sparkles, 
  Zap, 
  Clock,
  TrendingUp,
  Crown,
  Flame,
  Star,
  ArrowRight,
  ShoppingBag,
  Tag,
  Gem,
  Award,
  Diamond,
  X
} from "lucide-react";
import ProductCard from "../_components/ProductCard";
import { getSaleProducts, getCategories } from "../api/apiProduct";

export default function PremiumSaleProductsPage() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState([]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);

  useEffect(() => {
    loadSaleProducts();
    loadCategories();
    const handleScroll = () => setIsScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, searchTerm, sortBy, selectedCategory]);

  const loadSaleProducts = async () => {
    try {
      setLoading(true);
      const saleProducts = await getSaleProducts(50);
      console.log("🛍️ Sản phẩm sale loaded:", saleProducts);
      setProducts(saleProducts || []);
    } catch (error) {
      console.error("❌ Lỗi tải sản phẩm khuyến mãi:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      setCategoryLoading(true);
      const categoriesData = await getCategories();
      console.log("📂 Danh mục loaded:", categoriesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("❌ Lỗi tải danh mục:", error);
      setCategories([]);
    } finally {
      setCategoryLoading(false);
    }
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];

    // Lọc theo từ khóa tìm kiếm
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Lọc theo danh mục - FIXED
    if (selectedCategory !== "all") {
      filtered = filtered.filter(product => {
        const productCategoryId = String(product.category_id);
        const selectedCategoryId = String(selectedCategory);
        console.log(`🔍 Filtering: ${productCategoryId} === ${selectedCategoryId}`, productCategoryId === selectedCategoryId);
        return productCategoryId === selectedCategoryId;
      });
    }

    console.log(`📊 Sau khi lọc: ${filtered.length} sản phẩm`);

    // Sắp xếp
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case "price-high":
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case "discount":
        filtered.sort((a, b) => {
          const discountA = a.oldPrice ? ((a.oldPrice - (a.price || 0)) / a.oldPrice) * 100 : 0;
          const discountB = b.oldPrice ? ((b.oldPrice - (b.price || 0)) / b.oldPrice) * 100 : 0;
          return discountB - discountA;
        });
        break;
      case "newest":
      default:
        filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
        break;
    }

    setFilteredProducts(filtered);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("newest");
  };

  const getCategoryName = (categoryId) => {
    if (!categoryId) return "Không có danh mục";
    const category = categories.find(cat => String(cat.id) === String(categoryId));
    return category ? category.name : `Danh mục ${categoryId}`;
  };

  const calculateStats = () => {
    const superSaleCount = products.filter(p => {
      if (!p.oldPrice || !p.price) return false;
      const discountPercent = ((p.oldPrice - p.price) / p.oldPrice) * 100;
      return discountPercent > 30;
    }).length;

    const maxDiscount = products.length > 0 ? Math.max(...products.map(p => {
      if (!p.oldPrice || !p.price) return 0;
      return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
    })) : 0;

    return [
      {
        icon: Diamond,
        value: superSaleCount,
        label: "Siêu khuyến mãi",
        color: "from-cyan-500 to-blue-600",
        bgColor: "bg-gradient-to-br from-white/90 to-cyan-50 border border-cyan-100"
      },
      {
        icon: Zap,
        value: products.length,
        label: "Sản phẩm giảm giá",
        color: "from-amber-500 to-orange-500",
        bgColor: "bg-gradient-to-br from-white/90 to-amber-50 border border-amber-100"
      },
      {
        icon: Clock,
        value: "24h",
        label: "Deal sốc hôm nay",
        color: "from-emerald-500 to-teal-600",
        bgColor: "bg-gradient-to-br from-white/90 to-emerald-50 border border-emerald-100"
      },
      {
        icon: TrendingUp,
        value: `${maxDiscount > 0 ? maxDiscount : 0}%`,
        label: "Giảm giá cao nhất",
        color: "from-rose-500 to-pink-600",
        bgColor: "bg-gradient-to-br from-white/90 to-rose-50 border border-rose-100"
      }
    ];
  };

  const stats = calculateStats();

  // Premium Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        duration: 0.8
      }
    }
  };

  const itemVariants = {
    hidden: { 
      y: 40, 
      opacity: 0,
      scale: 0.9
    },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        duration: 0.6
      }
    }
  };

  const floatingAnimation = {
    y: [0, -10, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut"
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-100/50 via-slate-50/50 to-cyan-100/50"></div>
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-200/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-3xl p-6 animate-pulse">
                <div className="bg-slate-200 h-60 rounded-2xl mb-4"></div>
                <div className="bg-slate-200 h-6 rounded mb-2"></div>
                <div className="bg-slate-200 h-4 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 text-slate-800">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-cyan-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-gradient-to-r from-emerald-200/30 to-teal-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-amber-200/30 to-orange-200/30 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Sticky Navigation - Light & Elegant */}
      <motion.nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/80 py-4 shadow-sm' 
            : 'bg-transparent py-6'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="container mx-auto px-4 flex justify-between items-center">
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
          >
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-2 rounded-2xl shadow-lg">
              <Gem className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
              NNC DEALS
            </span>
          </motion.div>

          <div className="flex items-center gap-6">
            <motion.div 
              className="relative"
              whileHover={{ scale: 1.05 }}
            >
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Tìm kiếm deal siêu hời..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white/80 backdrop-blur-lg border border-slate-300 rounded-2xl pl-12 pr-6 py-3 text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300 w-80 shadow-sm"
              />
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Premium Hero Section - Light & Bright */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/60 to-cyan-50/60"></div>
        
        {/* Animated Orbs */}
        <motion.div 
          className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-full blur-2xl"
          animate={floatingAnimation}
        />
        <motion.div 
          className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 rounded-full blur-2xl"
          animate={{
            ...floatingAnimation,
            transition: { ...floatingAnimation.transition, delay: 1 }
          }}
        />

        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="max-w-6xl mx-auto"
          >
            {/* Premium Badge */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
              className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-xl border border-slate-200 rounded-full px-8 py-4 mb-8 shadow-lg"
            >
              <Award className="w-6 h-6 text-cyan-600" />
              <span className="font-bold text-lg uppercase tracking-widest bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
                Ưu Đãi Độc Quyền
              </span>
              <Sparkles className="w-6 h-6 text-amber-500" />
            </motion.div>

            {/* Main Heading */}
            <motion.h1 
              className="text-6xl md:text-8xl lg:text-9xl font-black mb-8 leading-none"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <span className="bg-gradient-to-r from-slate-800 via-cyan-700 to-blue-800 bg-clip-text text-transparent">
                DEAL
              </span>
              <br />
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                XỊN
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-xl md:text-2xl text-slate-600 mb-12 max-w-4xl mx-auto leading-relaxed font-light"
            >
              Khám phá bộ sưu tập <span className="font-bold text-cyan-600">sản phẩm cao cấp</span> với mức giảm giá 
              <span className="font-bold text-emerald-600"> lên đến 70%</span>. Cơ hội sở hữu <span className="font-bold text-blue-600">thiết kế đẳng cấp</span> với giá không tưởng!
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-6 justify-center items-center"
            >
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  background: "linear-gradient(135deg, #06B6D4 0%, #3B82F6 50%, #8B5CF6 100%)"
                }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-12 py-6 rounded-2xl font-black text-lg shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/20 flex items-center gap-4 group"
                onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <span>Khám Phá Ngay</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.9)" }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/70 backdrop-blur-lg border border-slate-300 text-slate-700 px-8 py-6 rounded-2xl font-bold hover:shadow-lg transition-all duration-300 flex items-center gap-3 shadow-sm"
              >
                <Tag className="w-5 h-5" />
                <span>Deal Hot Nhất</span>
              </motion.button>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-slate-400/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-slate-500 rounded-full mt-2"></div>
          </div>
        </motion.div>
      </section>

      {/* Premium Stats Section - Light Cards */}
      {products.length > 0 && (
        <section className="relative py-20">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/30"></div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.6 }}
                  whileHover={{ 
                    scale: 1.05,
                    y: -5,
                    transition: { type: "spring", stiffness: 300 }
                  }}
                  className={`${stat.bgColor} backdrop-blur-lg rounded-2xl p-6 text-center relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300`}
                >
                  {/* Animated Background */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                  
                  <div className="relative z-10">
                    <div className={`inline-flex items-center justify-center w-14 h-14 bg-gradient-to-r ${stat.color} rounded-xl mb-4 shadow-md`}>
                      <stat.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-2xl font-black text-slate-800 mb-2">
                      {stat.value}
                    </div>
                    <div className="text-sm font-medium text-slate-600 uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      {/* Premium Products Section */}
      <section id="products-section" className="relative py-20">
        <div className="container mx-auto px-4">
          {/* Premium Filters - IMPROVED */}
          {products.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl p-6 mb-12 shadow-lg"
            >
              <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
                <div className="flex items-center gap-6 flex-wrap">
                  <div className="flex items-center gap-3">
                    <Filter className="w-6 h-6 text-cyan-600" />
                    <span className="font-bold text-lg text-slate-800">Bộ Lọc Thông Minh</span>
                  </div>
                  
                  {/* Category Filter - FIXED */}
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => {
                        console.log("🎯 Selected category:", e.target.value);
                        setSelectedCategory(e.target.value);
                      }}
                      className="bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300 shadow-sm min-w-48"
                    >
                      <option value="all">📂 Tất cả danh mục</option>
                      {categoryLoading ? (
                        <option disabled>Đang tải danh mục...</option>
                      ) : (
                        categories.map(category => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))
                      )}
                    </select>
                    
                    {/* Selected Category Badge */}
                    {selectedCategory !== "all" && categories.length > 0 && (
                      <div className="absolute -top-2 -right-2">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1"
                        >
                          <span>{getCategoryName(selectedCategory)}</span>
                          <button
                            onClick={() => setSelectedCategory("all")}
                            className="hover:bg-white/20 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.div>
                      </div>
                    )}
                  </div>

                  {/* Sort Filter */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300 shadow-sm"
                  >
                    <option value="newest">🆕 Mới nhất</option>
                    <option value="price-low">💰 Giá thấp đến cao</option>
                    <option value="price-high">💎 Giá cao đến thấp</option>
                    <option value="discount">🔥 Giảm giá nhiều</option>
                  </select>

                  {/* Clear Filters Button */}
                  {(searchTerm || selectedCategory !== "all" || sortBy !== "newest") && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={clearFilters}
                      className="bg-slate-100 border border-slate-300 text-slate-600 px-4 py-3 rounded-xl font-medium hover:bg-slate-200 transition-all duration-300 flex items-center gap-2 text-sm"
                    >
                      <X className="w-4 h-4" />
                      Xóa bộ lọc
                    </motion.button>
                  )}
                </div>

                {/* Results Counter */}
                <div className="text-slate-600 font-medium text-lg whitespace-nowrap">
                  Đang hiển thị <span className="text-cyan-600 font-bold">{filteredProducts.length}</span>/{products.length} sản phẩm
                </div>
              </div>

              {/* Active Filters Display */}
              {(searchTerm || selectedCategory !== "all") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 pt-4 border-t border-slate-200"
                >
                  <div className="flex items-center gap-2 text-sm text-slate-600 flex-wrap">
                    <span className="font-medium">Bộ lọc đang áp dụng:</span>
                    {searchTerm && (
                      <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                        Tìm: "{searchTerm}"
                      </span>
                    )}
                    {selectedCategory !== "all" && (
                      <span className="bg-cyan-100 text-cyan-800 px-2 py-1 rounded-full">
                        Danh mục: {getCategoryName(selectedCategory)}
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Category Quick Filter */}
          {categories.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <div className="flex flex-wrap gap-3 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory("all")}
                  className={`px-6 py-3 rounded-2xl font-medium transition-all duration-300 border ${
                    selectedCategory === "all"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-transparent shadow-lg"
                      : "bg-white/80 text-slate-700 border-slate-300 hover:bg-white shadow-sm"
                  }`}
                >
                  Tất cả
                </motion.button>
                
                {categories.slice(0, 6).map(category => (
                  <motion.button
                    key={category.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(String(category.id))}
                    className={`px-6 py-3 rounded-2xl font-medium transition-all duration-300 border ${
                      selectedCategory === String(category.id)
                        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-transparent shadow-lg"
                        : "bg-white/80 text-slate-700 border-slate-300 hover:bg-white shadow-sm"
                    }`}
                  >
                    {category.name}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Premium Products Grid */}
          <AnimatePresence mode="wait">
            {filteredProducts.length > 0 ? (
              <motion.div
                key="premium-products-grid"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {filteredProducts.map((product, index) => {
                  const discountPercent = product.oldPrice && product.price 
                    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
                    : 0;

                  const badge = discountPercent > 30 ? "SIÊU SALE" : 
                               discountPercent > 0 ? "KHUYẾN MÃI" : undefined;

                  return (
                    <motion.div
                      key={product.id}
                      variants={itemVariants}
                      whileHover={{ 
                        y: -8,
                        transition: { type: "spring", stiffness: 300 }
                      }}
                      className="group"
                    >
                      <ProductCard
                        id={product.id}
                        name={product.name}
                        price={product.price}
                        oldPrice={product.oldPrice}
                        slug={product.slug}
                        images={product.images}
                        attributes={product.attributes}
                        hasAttributes={product.hasAttributes}
                        badge={badge}
                        category={getCategoryName(product.category_id)}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="no-products"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center py-20"
              >
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl p-16 max-w-2xl mx-auto shadow-lg">
                  <Search className="w-24 h-24 text-slate-400 mx-auto mb-6" />
                  <h3 className="text-3xl font-bold text-slate-800 mb-4">
                    {products.length === 0 ? "Đang cập nhật ưu đãi" : "Không tìm thấy sản phẩm phù hợp"}
                  </h3>
                  <p className="text-slate-600 text-lg mb-8">
                    {products.length === 0 
                      ? "Chúng tôi đang chuẩn bị những deal siêu hời cho bạn. Quay lại sau nhé!" 
                      : "Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm để khám phá thêm sản phẩm"
                    }
                  </p>
                  <div className="flex gap-4 justify-center">
                    {products.length === 0 ? (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={loadSaleProducts}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:shadow-lg transition-all duration-300 shadow-md"
                      >
                        <Sparkles className="w-5 h-5 inline mr-2" />
                        Tải lại trang
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={clearFilters}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:shadow-lg transition-all duration-300 shadow-md"
                      >
                        <X className="w-5 h-5 inline mr-2" />
                        Xóa bộ lọc
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Premium CTA Section */}
      {products.length > 0 && (
        <section className="relative py-32 overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-indigo-500/10">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent"></div>
          </div>
          
          <div className="container mx-auto px-4 relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              className="max-w-4xl mx-auto"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full mb-8 shadow-2xl"
              >
                <Crown className="w-10 h-10 text-white" />
              </motion.div>

              <h2 className="text-5xl md:text-7xl font-black mb-8">
                <span className="bg-gradient-to-r from-slate-800 via-cyan-700 to-blue-800 bg-clip-text text-transparent">
                  Đừng Bỏ Lỡ!
                </span>
              </h2>
              
              <p className="text-xl md:text-2xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
                Ưu đãi đặc biệt chỉ diễn ra trong thời gian giới hạn. 
                <span className="font-bold text-cyan-600"> Cơ hội sở hữu sản phẩm cao cấp với mức giá tốt nhất trong năm!</span>
              </p>
              
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  background: "linear-gradient(135deg, #06B6D4 0%, #3B82F6 50%, #8B5CF6 100%)"
                }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-16 py-6 rounded-2xl font-black text-xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/20 flex items-center gap-4 mx-auto group"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ShoppingBag className="w-6 h-6" />
                <span>Mua Ngay Kẻo Lỡ</span>
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </motion.button>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}