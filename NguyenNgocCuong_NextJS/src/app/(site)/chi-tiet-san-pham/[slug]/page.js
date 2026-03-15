"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { getProductBySlug } from "../../api/apiProduct";
import { IMAGE_URL } from "../../../config";
import ProductDetailClient from "../../_components/ProductDetailClient";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ProductPage({ params }) {
  const { slug } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    async function fetchData() {
      try {
        setLoading(true);
        const data = await getProductBySlug(slug);
        
        if (!data) {
          console.warn("⚠️ Không tìm thấy dữ liệu sản phẩm");
          return;
        }

        console.log("✅ Dữ liệu sản phẩm:", data);
        setProduct(data);
        
        // 🎯 ĐẢM BẢO mainImage luôn có giá trị hợp lệ
        const initialImage = data.thumbnail 
          ? IMAGE_URL + data.thumbnail 
          : data.images?.[0]?.image 
            ? IMAGE_URL + data.images[0].image 
            : "/images/placeholder.png";
            
        setMainImage(initialImage);

        if (data.related) setRelatedProducts(data.related);
      } catch (error) {
        console.error("❌ Lỗi khi tải sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [slug]);

  if (loading) {
    return <p className="text-center py-20 text-gray-500">⏳ Đang tải...</p>;
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">❌ Không tìm thấy sản phẩm</p>
        <button 
          onClick={() => router.back()}
          className="mt-4 bg-pink-500 text-white px-4 py-2 rounded-lg"
        >
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto py-10 px-4">
      <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10 relative">
        {/* Quay lại */}
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-6 flex items-center gap-2 
             bg-pink-500 text-white px-3 py-2 rounded-xl 
             shadow-md hover:bg-pink-600 transition"
        >
          <ArrowLeft size={20} />
          <span className="text-sm font-medium">Quay lại</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-10">
          {/* Hình ảnh sản phẩm */}
          <div>
            <div className="relative w-full h-[480px] bg-gray-50 rounded-2xl overflow-hidden shadow-md">
              <img
                src={mainImage}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                onError={(e) => {
                  e.target.src = "/images/placeholder.png";
                }}
              />
            </div>

            {/* Thumbnails */}
            <div className="flex gap-3 mt-4 overflow-x-auto scrollbar-hide">
              {/* Thumbnail chính */}
              <button
                onClick={() => setMainImage(IMAGE_URL + product.thumbnail)}
                className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all 
                  ${mainImage === IMAGE_URL + product.thumbnail
                    ? "border-pink-500 ring-2 ring-pink-300"
                    : "border-gray-200 hover:border-pink-300"
                  }`}
              >
                <img
                  src={IMAGE_URL + product.thumbnail}
                  alt="Ảnh đại diện"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = "/images/placeholder.png";
                  }}
                />
              </button>

              {/* Các thumbnail khác */}
              {product.images?.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setMainImage(IMAGE_URL + img.image)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all 
                    ${mainImage === IMAGE_URL + img.image
                      ? "border-pink-500 ring-2 ring-pink-300"
                      : "border-gray-200 hover:border-pink-300"
                    }`}
                >
                  <img
                    src={IMAGE_URL + img.image}
                    alt={img.alt || `Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "/images/placeholder.png";
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Nội dung sản phẩm */}
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              {product.name}
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Mã sản phẩm: <span className="font-medium">{product.slug}</span>
            </p>

            {/* Giá */}
            <div className="mt-5 flex items-center gap-3">
              <div className="text-3xl font-extrabold text-pink-600">
                {Number(product.price_buy).toLocaleString("vi-VN")}₫
              </div>
              {product.oldPrice && (
                <div className="text-lg text-gray-400 line-through">
                  {Number(product.oldPrice).toLocaleString("vi-VN")}₫
                </div>
              )}
            </div>

            {/* Mô tả ngắn */}
            <div className="mt-6 text-gray-700 leading-relaxed">
              <p>{product.description}</p>
            </div>

            {/* 🎯 TRUYỀN selectedImage - QUAN TRỌNG */}
            <div className="mt-8">
              <ProductDetailClient 
                product={product} 
                selectedImage={mainImage} // 🎯 Ảnh đang được chọn
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sản phẩm liên quan */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Sản phẩm liên quan
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => {
              const image = p.thumbnail
                ? IMAGE_URL + p.thumbnail
                : p.images?.[0]?.image
                  ? IMAGE_URL + p.images[0].image
                  : "/images/placeholder.png";

              return (
                <Link
                  key={p.slug}
                  href={`/san-pham/${p.slug}`}
                  className="bg-white rounded-2xl shadow-md p-4 hover:shadow-xl transition group"
                >
                  <div className="relative w-full h-48 rounded-xl overflow-hidden mb-3">
                    <img
                      src={image}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = "/images/placeholder.png";
                      }}
                    />
                  </div>
                  <h3 className="text-md font-semibold text-gray-800 line-clamp-2">
                    {p.name}
                  </h3>
                  <div className="text-pink-600 font-bold mt-1">
                    {Number(p.price_buy).toLocaleString("vi-VN")}₫
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}