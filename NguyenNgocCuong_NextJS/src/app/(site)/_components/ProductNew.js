"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { useDragScroll } from "../hooks/useDragScroll";
import { getNewProducts } from "../api/apiProduct";
import { Sparkles, RefreshCw } from "lucide-react";

export default function ProductNew() {
  const dragScroll = useDragScroll();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log("🔄 Đang tải sản phẩm mới...");
        const data = await getNewProducts(12);
        
        console.log("✅ Sản phẩm từ API (có attributes):", data);

        // 🎯 KIỂM TRA VÀ CHUẨN HÓA DỮ LIỆU - PHIÊN BẢN MỚI
        const validatedProducts = data.map(product => {
          const normalizedId = product.id ? Number(product.id) : null;
          
          if (!normalizedId || isNaN(normalizedId)) {
            console.warn("⚠️ Sản phẩm có ID không hợp lệ:", product);
          }

          return {
            ...product,
            id: normalizedId,
            price: product.price ? Number(product.price) : 0,
            oldPrice: product.oldPrice ? Number(product.oldPrice) : 0,
            images: Array.isArray(product.images) ? product.images : [product.images],
            slug: product.slug || `product-${normalizedId}`,
            // ĐẢM BẢO ATTRIBUTES ĐƯỢC TRUYỀN XUỐNG
            attributes: product.attributes || [],
            hasAttributes: product.hasAttributes || false
          };
        });

        console.log("🎯 Sản phẩm đã chuẩn hóa (có attributes):", validatedProducts);
        setProducts(validatedProducts);

      } catch (err) {
        console.error("❌ Lỗi tải sản phẩm:", err);
        setError("Không thể tải sản phẩm. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <section className="mb-16 px-4 md:px-8">
        <div className="text-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-pink-500 mb-4" />
          <p className="text-gray-600">Đang tải sản phẩm mới...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mb-16 px-4 md:px-8">
        <div className="text-center py-12 text-red-500">
          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      className="mb-20 px-4 md:px-8"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {/* Header với icon */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Sparkles className="w-8 h-8 text-pink-500" />
          <h3 className="relative text-3xl md:text-4xl font-extrabold 
                     bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 
                     bg-clip-text text-transparent drop-shadow-sm">
            Sản phẩm mới
          </h3>
          <Sparkles className="w-8 h-8 text-indigo-500" />
        </div>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Khám phá những sản phẩm mới nhất với thiết kế độc đáo và chất lượng tuyệt vời
        </p>
        <div className="mt-4 h-1 w-24 mx-auto 
                    bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 
                    rounded-full transition-all duration-500 hover:w-32"></div>
      </div>

      {/* Products Grid/Scroll */}
      {products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>Chưa có sản phẩm mới nào.</p>
        </div>
      ) : (
        <motion.div
          ref={dragScroll.ref}
          onMouseDown={dragScroll.onMouseDown}
          onMouseLeave={dragScroll.onMouseLeave}
          onMouseUp={dragScroll.onMouseUp}
          onMouseMove={dragScroll.onMouseMove}
          className="flex gap-6 overflow-x-auto overflow-y-hidden scrollbar-hide snap-x snap-mandatory touch-pan-x overscroll-x-contain scroll-smooth cursor-grab active:cursor-grabbing select-none pb-4"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {products.map((product, index) => (
            <motion.div
              key={product.id || index}
              className="snap-center shrink-0 w-80"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{
                duration: 0.5,
                ease: "easeOut",
                delay: index * 0.1,
              }}
              onClick={(e) => {
                if (dragScroll.isDragging.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <ProductCard
                id={product.id}
                images={product.images}
                name={product.name}
                price={product.price}
                oldPrice={product.oldPrice}
                slug={product.slug}
                badge="Mới"
                // TRUYỀN ATTRIBUTES XUỐNG PRODUCTCARD
                attributes={product.attributes}
                hasAttributes={product.hasAttributes}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* View All Button */}
      <div className="text-center mt-8">
        <Link
          href="/san-pham"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 text-white font-semibold px-8 py-3 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Xem tất cả sản phẩm
          <Sparkles className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}