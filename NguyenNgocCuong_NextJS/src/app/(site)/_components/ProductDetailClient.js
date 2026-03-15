"use client";

import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { ShoppingCart, Zap, ChevronDown, Check } from "lucide-react";
import { IMAGE_URL } from "../../config";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ProductDetailClient({ product, selectedImage }) {
  const [qty, setQty] = useState(1);
  const [selectedAttrs, setSelectedAttrs] = useState({});
  const { addToCart } = useCart();
  const router = useRouter();

  // 🎯 DEBUG: Kiểm tra dữ liệu
  useEffect(() => {
    console.log("🎯 PRODUCT DETAIL - Data received:", {
      productName: product?.name,
      selectedImage: selectedImage, // 🎯 Ảnh đang chọn
      hasAttributes: product?.attributes?.length > 0,
      totalAttributes: product?.attributes?.length || 0
    });
  }, [product, selectedImage]);

  // Gom nhóm attributes
  const groupedAttrs = product?.attributes?.reduce((acc, attr) => {
    const key = attr.attribute.name;
    if (!acc[key]) acc[key] = [];
    acc[key].push({
      value: attr.value,
      attribute_id: attr.attribute_id,
      attribute_name: attr.attribute.name,
      product_attribute_id: attr.id
    });
    return acc;
  }, {}) || {};

  const handleSelectAttr = (name, value) => {
    setSelectedAttrs((prev) => ({ ...prev, [name]: value }));
  };

  const checkAllSelected = () => {
    const keys = Object.keys(groupedAttrs);
    return keys.every((k) => selectedAttrs[k]);
  };

  const getVariantInfo = () => {
    if (Object.keys(selectedAttrs).length === 0) return null;
    
    const variantString = Object.values(selectedAttrs).join(' - ');
    
    const selectedAttributesFull = [];
    
    Object.entries(selectedAttrs).forEach(([attrName, attrValue]) => {
      const attrGroup = groupedAttrs[attrName];
      if (attrGroup) {
        const selectedAttr = attrGroup.find(attr => attr.value === attrValue);
        if (selectedAttr) {
          selectedAttributesFull.push({
            attribute_id: selectedAttr.attribute_id,
            attribute_name: selectedAttr.attribute_name,
            value: selectedAttr.value,
            product_attribute_id: selectedAttr.product_attribute_id
          });
        }
      }
    });

    return {
      variantString: variantString,
      attributesFull: selectedAttributesFull
    };
  };

  const handleAdd = () => {
    if (!product) {
      toast.error("❌ Lỗi: Không có thông tin sản phẩm");
      return;
    }

    // Kiểm tra attributes nếu có
    if (Object.keys(groupedAttrs).length > 0 && !checkAllSelected()) {
      toast.error("⚠️ Vui lòng chọn đầy đủ thuộc tính trước khi thêm vào giỏ hàng!");
      return;
    }

    const variantInfo = getVariantInfo();
    const productId = typeof product.id === 'string' ? Number(product.id) : product.id;
    
    // 🎯 QUAN TRỌNG: Sử dụng selectedImage làm ảnh chính
    // Fallback nếu selectedImage không có
    const productImage = selectedImage || 
                        (product.thumbnail ? IMAGE_URL + product.thumbnail : "/images/placeholder.png");

    console.log("🛒 ADD TO CART - Final data:", {
      id: productId,
      name: product.name,
      image: productImage, // 🎯 Ảnh sẽ hiển thị trong giỏ hàng
      selectedImage: selectedImage,
      variant: variantInfo?.variantString,
      quantity: qty
    });

    // Tạo cart item
    const cartItem = {
      id: productId,
      slug: product.slug,
      name: product.name,
      price: product.price_buy,
      image: productImage, // 🎯 Ảnh đang được chọn
      qty: qty,
      variant: variantInfo?.variantString || null,
      attributes: selectedAttrs,
      attributes_full: variantInfo?.attributesFull || [],
      product_attributes: product.attributes || [],
      product_data: {
        category_id: product.category_id,
        category_name: product.category?.name,
        description: product.description,
        content: product.content,
        status: product.status
      }
    };

    addToCart(cartItem);
    
    toast.success(`✅ Đã thêm "${product.name}" vào giỏ hàng!`);
    setQty(1);
  };

  const handleBuyNow = () => {
    if (Object.keys(groupedAttrs).length > 0 && !checkAllSelected()) {
      toast.error("⚠️ Vui lòng chọn đầy đủ thuộc tính trước khi mua ngay!");
      return;
    }
    handleAdd();
    router.push("/gio-hang");
  };

  const renderAttributeOptions = (attrName, values) => {
    return values.map((attr) => (
      <button
        key={attr.value}
        onClick={() => handleSelectAttr(attrName, attr.value)}
        className={`px-5 py-2.5 rounded-full border transition-all flex items-center gap-2
          ${selectedAttrs[attrName] === attr.value
            ? "bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg scale-105"
            : "border-gray-300 text-gray-700 hover:border-pink-400 hover:text-pink-600"
          }`}
      >
        {attr.value}
        {selectedAttrs[attrName] === attr.value && <Check size={16} />}
      </button>
    ));
  };

  if (!product) {
    return <div className="text-red-500">Lỗi: Không có dữ liệu sản phẩm</div>;
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Attributes */}
      {Object.keys(groupedAttrs).length > 0 &&
        Object.entries(groupedAttrs).map(([attrName, values]) => (
          <div key={attrName}>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              {attrName}
            </h3>
            <div className="flex flex-wrap gap-3">
              {renderAttributeOptions(attrName, values)}
            </div>
          </div>
        ))}

      {/* Debug info - chỉ hiển thị trong development */}
      {/* {process.env.NODE_ENV === 'development' && (
        <div className="p-4 bg-gray-100 rounded-lg">
          <h4 className="font-semibold text-sm mb-2">🔧 Debug Info:</h4>
          <div className="text-xs space-y-1">
            <div><strong>Selected Image URL:</strong> {selectedImage}</div>
            <div><strong>Selected Attributes:</strong> {JSON.stringify(selectedAttrs)}</div>
            <div><strong>All Attributes:</strong> {product.attributes?.length || 0}</div>
          </div>
        </div>
      )} */}

      {/* Quantity */}
      <div className="flex items-center gap-4">
        <span className="text-gray-700 font-medium">Số lượng</span>
        <div className="flex items-center border border-gray-200 rounded-full overflow-hidden shadow-sm">
          <button
            className="px-4 py-2 text-lg font-bold text-gray-600 hover:bg-gray-100 transition"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <div className="px-6 py-2 font-semibold text-gray-800">{qty}</div>
          <button
            className="px-4 py-2 text-lg font-bold text-gray-600 hover:bg-gray-100 transition"
            onClick={() => setQty((q) => q + 1)}
          >
            +
          </button>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 flex-1 px-6 py-3 
                     bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 
                     text-white rounded-2xl font-semibold shadow-lg shadow-pink-200/60 
                     hover:scale-105 active:scale-95 transition-all"
        >
          <ShoppingCart size={20} />
          Thêm vào giỏ
        </button>

        <button
          onClick={handleBuyNow}
          className="flex items-center justify-center gap-2 flex-1 px-6 py-3 
                     border-2 border-green-500 text-green-600 hover:bg-green-50 
                     rounded-2xl font-semibold shadow-md hover:scale-105 active:scale-95 transition-all"
        >
          <Zap size={20} />
          Mua ngay
        </button>
      </div>

      {/* Smart Suggestion */}
      <div className="text-sm text-gray-500 mt-2 flex items-center gap-1">
        <ChevronDown size={14} />
        <span>Giao hàng nhanh 2h tại TP.HCM · Miễn phí đổi trả 7 ngày</span>
      </div>
    </div>
  );
}