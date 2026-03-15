"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingCart, Eye, Tag, Sparkles } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useRouter, usePathname } from "next/navigation";

export default function ProductCard({ 
  id, 
  images, 
  name, 
  price, 
  oldPrice, 
  slug, 
  badge,
  attributes = [],
  hasAttributes = false
}) {
  const [currentImage, setCurrentImage] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const { addToCart } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  const hasSale = oldPrice && oldPrice > price;
  const discountPercent = hasSale ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const displayAttributes = attributes.slice(0, 2);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log("🛒 Adding product to cart:", { id, name, price });
    
    const productData = {
      id: id,
      name: name,
      price: price,
      oldPrice: oldPrice,
      image: images[0],
      slug: slug,
      variant: displayAttributes.length > 0 ? displayAttributes.map(attr => attr.value).join(', ') : null,
      qty: 1
    };

    addToCart(productData);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log("👁️ Quick view product:", { id, name });
    // TODO: Implement quick view modal
  };

  return (
    <motion.div
      className="group bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-700 overflow-hidden border border-gray-100 hover:border-pink-300/50 relative flex flex-col h-full"
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Premium Badge với hiệu ứng ánh sáng */}
      {badge && (
        <div className="absolute top-4 left-4 z-20">
          <motion.span 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-2xl backdrop-blur-sm border border-white/20 flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            {badge}
          </motion.span>
        </div>
      )}

      {/* Discount Badge với animation */}
      {hasSale && (
        <div className="absolute top-4 right-4 z-20">
          <motion.span 
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-red-500 to-orange-500 text-white text-sm font-bold px-3 py-2 rounded-full shadow-2xl backdrop-blur-sm border border-white/20"
          >
            -{discountPercent}%
          </motion.span>
        </div>
      )}

      {/* Image Container - Cố định chiều cao */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex-shrink-0">
        <Link href={`/chi-tiet-san-pham/${slug}`}>
          <div className="relative h-60 w-full overflow-hidden">
            {/* Main Image với hiệu ứng premium */}
            <motion.img
              src={images[currentImage]}
              alt={name}
              className="w-full h-full object-cover"
              whileHover={{ 
                scale: 1.1,
                transition: { duration: 0.8, ease: "easeOut" }
              }}
            />
            
            {/* Glassmorphism Overlay */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent transition-all duration-500 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`} />

            {/* Action Buttons - Premium Design */}
            <motion.div 
              className={`absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-3 transition-all duration-500 ${
                isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              initial={false}
            >
              {/* Quick View Button */}
              <motion.button
                whileHover={{ 
                  scale: 1.1,
                  y: -2,
                  transition: { type: "spring", stiffness: 400 }
                }}
                whileTap={{ scale: 0.9 }}
                className="bg-white/90 backdrop-blur-lg text-gray-800 p-4 rounded-2xl shadow-2xl hover:bg-white hover:shadow-3xl transition-all duration-300 border border-white/30 hover:border-pink-300 group/btn"
                onClick={() => router.push(`/chi-tiet-san-pham/${slug}`)}
              >
                <Eye className="w-5 h-5 group-hover/btn:text-pink-600 transition-colors" />
              </motion.button>
              
              {/* Add to Cart Button */}
              <motion.button
                whileHover={{ 
                  scale: 1.1,
                  y: -2,
                  transition: { type: "spring", stiffness: 400 }
                }}
                whileTap={{ scale: 0.9 }}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-4 rounded-2xl shadow-2xl hover:shadow-3xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 border border-white/30 backdrop-blur-lg"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-5 h-5" />
              </motion.button>
            </motion.div>

            {/* Shine Effect */}
            <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 transition-all duration-1000 ${
              isHovered ? 'translate-x-full' : '-translate-x-full'
            }`} />
          </div>
        </Link>
      </div>

      {/* Product Info - Flex container để chiếm không gian còn lại */}
      <div className="p-6 flex flex-col flex-1 min-h-[180px]">
        {/* Product Name - Fixed height với line clamp */}
        <Link href={`/chi-tiet-san-pham/${slug}`}>
          <h3 className="font-bold text-lg text-gray-900 hover:text-pink-600 transition-colors duration-300 line-clamp-2 mb-3 min-h-[3.5rem] leading-tight">
            {name}
          </h3>
        </Link>

        {/* ATTRIBUTES SECTION - Luôn hiển thị để giữ layout */}
        <div className="mb-4 flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Tag className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
              Thuộc tính
            </span>
          </div>
          
          {hasAttributes && displayAttributes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {displayAttributes.map((attr, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="inline-block bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 text-xs px-3 py-2 rounded-xl border border-gray-200/80 hover:border-pink-300/50 hover:from-pink-50 hover:to-purple-50 transition-all duration-300 backdrop-blur-sm font-medium"
                  title={`${attr.name}: ${attr.value}`}
                >
                  {attr.value}
                </motion.span>
              ))}
              {attributes.length > 2 && (
                <span className="inline-block bg-gray-200/80 text-gray-600 text-xs px-3 py-2 rounded-xl border border-gray-300/50 backdrop-blur-sm">
                  +{attributes.length - 2}
                </span>
              )}
            </div>
          ) : (
            /* Placeholder khi không có attributes - giữ nguyên layout */
            <div className="text-gray-400 text-sm italic py-1">
              Đang cập nhật...
            </div>
          )}
        </div>

        {/* Price & Actions - Fixed height */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
          <div className="flex flex-col">
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              {price.toLocaleString('vi-VN')}₫
            </span>
            {hasSale && (
              <span className="text-lg text-gray-400 line-through font-medium">
                {oldPrice.toLocaleString('vi-VN')}₫
              </span>
            )}
          </div>
          
          {/* Desktop Add to Cart */}
          <motion.button
            whileHover={{ 
              scale: 1.05,
              transition: { type: "spring", stiffness: 400 }
            }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-3 rounded-2xl shadow-lg hover:shadow-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 backdrop-blur-sm border border-white/20 hidden lg:block"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Mobile Add to Cart - Luôn hiển thị để giữ layout */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 mt-4 lg:hidden font-bold flex items-center justify-center gap-3 backdrop-blur-sm border border-white/20"
          onClick={handleAddToCart}
        >
          <ShoppingCart className="w-5 h-5" />
          <span>Thêm vào giỏ</span>
        </motion.button>
      </div>

      {/* Hover Border Effect */}
      <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-pink-300/30 transition-all duration-500 pointer-events-none" />
    </motion.div>
  );
}