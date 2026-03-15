"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, RefreshCw, Tag, Grid } from "lucide-react";
import ProductCard from "./ProductCard";
import { getCategories } from "../api/apiCategory";
import { getProductsByCategory } from "../api/apiProduct";

export default function CategoryWithProducts() {
  const [categories, setCategories] = useState([]);
  const [productsByCat, setProductsByCat] = useState({});
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCat, setActiveCat] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("🔄 Đang tải danh mục và sản phẩm...");

        // ✅ getCategories trả về { meta, data }
        const { data: cats = [] } = await getCategories();

        if (!mounted) return;

        // lọc danh mục status = 1
        const active = cats.filter((c) => Number(c.status) === 1);
        console.log("✅ Danh mục active:", active);
        setCategories(active);

        let all = [];

        // lấy sản phẩm từng danh mục
        await Promise.all(
          active.map(async (cat) => {
            try {
              const ps = await getProductsByCategory(cat.id, 8);
              if (!mounted) return;
              
              // 🎯 CHUẨN HÓA DỮ LIỆU SẢN PHẨM
              const validatedProducts = ps.map(product => ({
                ...product,
                id: product.id ? Number(product.id) : null,
                price: product.price ? Number(product.price) : 0,
                oldPrice: product.oldPrice ? Number(product.oldPrice) : 0,
                images: Array.isArray(product.images) ? product.images : [product.images],
                slug: product.slug || `product-${product.id}`,
                attributes: product.attributes || [],
                hasAttributes: product.hasAttributes || false
              }));

              setProductsByCat((prev) => ({ 
                ...prev, 
                [cat.id]: validatedProducts 
              }));
              all = [...all, ...validatedProducts];
            } catch (err) {
              console.error(`❌ Lỗi tải sản phẩm cho danh mục ${cat.name}:`, err);
            }
          })
        );

        setAllProducts(all);
        console.log("🎯 Tất cả sản phẩm đã tải:", all.length);

      } catch (err) {
        console.error("❌ Lỗi tải danh mục:", err);
        setError("Không thể tải danh mục và sản phẩm. Vui lòng thử lại.");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-purple-500 mb-4" />
          <p className="text-gray-600">Đang tải danh mục & sản phẩm...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12 text-red-500">
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return (
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12 text-gray-500">
          <Tag className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>Chưa có danh mục nào.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Section */}
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <Tag className="w-8 h-8 text-purple-500" />
          <h2 className="relative text-3xl md:text-4xl font-extrabold 
                     bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 
                     bg-clip-text text-transparent drop-shadow-sm">
            Danh mục nổi bật
          </h2>
          <Tag className="w-8 h-8 text-rose-500" />
        </div>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-6">
          Khám phá các sản phẩm đa dạng được phân loại theo danh mục
        </p>
        <div className="mt-4 h-1 w-24 mx-auto 
                    bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 
                    rounded-full transition-all duration-500 hover:w-32"></div>
      </motion.div>

      {/* Filter bar - CÓ NÚT "TẤT CẢ" */}
      <motion.div
        className="flex flex-wrap justify-center gap-3 mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {/* Nút "Tất cả" */}
        <motion.button
          onClick={() => setActiveCat(null)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 border-2 flex items-center gap-2
            ${
              activeCat === null
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg border-transparent"
                : "bg-white text-gray-700 border-gray-200 hover:border-purple-300 hover:bg-purple-50"
            }`}
        >
          <Grid className="w-4 h-4" />
          Tất cả
        </motion.button>

        {/* Các nút danh mục */}
        {categories.map((cat) => (
          <motion.button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 border-2
              ${
                activeCat === cat.id
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg border-transparent"
                  : "bg-white text-gray-700 border-gray-200 hover:border-purple-300 hover:bg-purple-50"
              }`}
          >
            {cat.name}
          </motion.button>
        ))}
      </motion.div>

      {/* Render products - CÓ CHẾ ĐỘ "TẤT CẢ" */}
      {activeCat === null ? (
        // 🔥 HIỂN THỊ TẤT CẢ SẢN PHẨM
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          {/* Header cho chế độ "Tất cả" */}
          <div className="relative flex items-center justify-between">
            <div className="text-center flex-1">
              <h2
                className="inline-block text-2xl sm:text-3xl md:text-4xl font-extrabold
                  bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500
                  bg-clip-text text-transparent drop-shadow-md"
              >
                Tất cả sản phẩm
              </h2>
              <div
                className="block mt-3 h-1 w-32 mx-auto rounded-full
                  bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500
                  shadow-lg"
              />
            </div>

            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 text-sm font-medium
                text-white bg-gradient-to-r from-purple-500 to-pink-500 
                backdrop-blur px-5 py-2.5 rounded-full hover:shadow-lg 
                transition-all duration-300 hover:gap-3 hover:scale-105"
            >
              Xem thêm <ArrowRight size={16} />
            </Link>
          </div>

          {/* Grid sản phẩm cho "Tất cả" */}
          {allProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>Chưa có sản phẩm nào.</p>
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              initial="hidden"
              whileInView="show"
              viewport={{ once: false, amount: 0.1 }}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.1 } },
              }}
            >
              {allProducts.map((p, i) => (
                <motion.div
                  key={p.id}
                  variants={{
                    hidden: { opacity: 0, y: 20, scale: 0.95 },
                    show: { opacity: 1, y: 0, scale: 1 },
                  }}
                  transition={{
                    duration: 0.5,
                    ease: "easeOut",
                    delay: i * 0.03, // Delay nhỏ hơn vì nhiều sản phẩm
                  }}
                >
                  <ProductCard 
                    id={p.id}
                    images={p.images}
                    name={p.name}
                    price={p.price}
                    oldPrice={p.oldPrice}
                    slug={p.slug}
                    attributes={p.attributes}
                    hasAttributes={p.hasAttributes}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      ) : (
        // 🔥 HIỂN THỊ THEO DANH MỤC ĐƯỢC CHỌN
        categories
          .filter((c) => c.id === activeCat)
          .map((cat) => {
            const products = productsByCat[cat.id] || [];
            
            if (!products.length) {
              return (
                <motion.div
                  key={cat.id}
                  className="text-center py-12 text-gray-500"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: false }}
                  transition={{ duration: 0.5 }}
                >
                  <p>Chưa có sản phẩm nào trong danh mục {cat.name}.</p>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="space-y-8"
              >
                {/* Category Header */}
                <div className="relative flex items-center justify-between">
                  <div className="text-center flex-1">
                    <h2
                      className="inline-block text-2xl sm:text-3xl md:text-4xl font-extrabold
                        bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500
                        bg-clip-text text-transparent drop-shadow-md"
                    >
                      {cat.name}
                    </h2>
                    <div
                      className="block mt-3 h-1 w-32 mx-auto rounded-full
                        bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500
                        shadow-lg"
                    />
                  </div>

                  <Link
                    href={`/danh-muc/${cat.slug ?? cat.id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium
                      text-white bg-gradient-to-r from-purple-500 to-pink-500 
                      backdrop-blur px-5 py-2.5 rounded-full hover:shadow-lg 
                      transition-all duration-300 hover:gap-3 hover:scale-105"
                  >
                    Xem tất cả <ArrowRight size={16} />
                  </Link>
                </div>

                {/* Product grid */}
                <motion.div
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: false, amount: 0.1 }}
                  variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: 0.1 } },
                  }}
                >
                  {products.map((p, i) => (
                    <motion.div
                      key={p.id}
                      variants={{
                        hidden: { opacity: 0, y: 20, scale: 0.95 },
                        show: { opacity: 1, y: 0, scale: 1 },
                      }}
                      transition={{
                        duration: 0.5,
                        ease: "easeOut",
                        delay: i * 0.05,
                      }}
                    >
                      <ProductCard 
                        id={p.id}
                        images={p.images}
                        name={p.name}
                        price={p.price}
                        oldPrice={p.oldPrice}
                        slug={p.slug}
                        attributes={p.attributes}
                        hasAttributes={p.hasAttributes}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            );
          })
      )}
    </section>
  );
}