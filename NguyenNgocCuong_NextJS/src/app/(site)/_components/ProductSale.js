"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { useDragScroll } from "../hooks/useDragScroll";
import { getSaleProducts } from "../api/apiProduct";
import { Flame, RefreshCw } from "lucide-react";

export default function ProductSale() {
  const dragScroll = useDragScroll();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log("🔄 Đang tải sản phẩm khuyến mãi...");
        const data = await getSaleProducts(12); // Tăng lên 12 sản phẩm
        
        console.log("✅ Sản phẩm sale từ API:", data);

        // 🎯 KIỂM TRA VÀ CHUẨN HÓA DỮ LIỆU
        const validatedProducts = data.map(product => {
          const normalizedId = product.id ? Number(product.id) : null;
          
          if (!normalizedId || isNaN(normalizedId)) {
            console.warn("⚠️ Sản phẩm sale có ID không hợp lệ:", product);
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

        console.log("🎯 Sản phẩm sale đã chuẩn hóa:", validatedProducts);
        setProducts(validatedProducts);

      } catch (err) {
        console.error("❌ Lỗi tải sản phẩm khuyến mãi:", err);
        setError("Không thể tải sản phẩm khuyến mãi. Vui lòng thử lại.");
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
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-red-500 mb-4" />
          <p className="text-gray-600">Đang tải sản phẩm khuyến mãi...</p>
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
          <Flame className="w-8 h-8 text-red-500" />
          <h3 className="relative text-3xl md:text-4xl font-extrabold 
                     bg-gradient-to-r from-yellow-400 via-red-500 to-pink-600 
                     bg-clip-text text-transparent drop-shadow-sm">
            Sản phẩm khuyến mãi
          </h3>
          <Flame className="w-8 h-8 text-yellow-500" />
        </div>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Khám phá những ưu đãi hấp dẫn với mức giá tốt nhất chỉ có tại cửa hàng chúng tôi
        </p>
        <div className="mt-4 h-1 w-24 mx-auto 
                    bg-gradient-to-r from-yellow-400 via-red-500 to-pink-600 
                    rounded-full transition-all duration-500 hover:w-32"></div>
      </div>

      {/* Products Grid/Scroll */}
      {products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>Hiện tại chưa có sản phẩm khuyến mãi.</p>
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
              className="snap-center shrink-0 w-80" // Tăng kích thước card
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
                badge="Sale"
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
          href="/san-pham?filter=sale"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold px-8 py-3 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Xem tất cả khuyến mãi
          <Flame className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}