"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getBannerById } from "../../../../api/apiBanner";
import { ImageIcon, ArrowLeft, Pencil, ExternalLink, Calendar, BarChart3, MapPin, ListOrdered, Eye, EyeOff } from "lucide-react";

export default function ShowBannerPage() {
  const { id } = useParams();
  const router = useRouter();
  const [banner, setBanner] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      getBannerById(id)
        .then((data) => {
          setBanner(data);
          setImageError(false);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded-lg w-3/4"></div>
            <div className="h-64 bg-gray-200 rounded-2xl"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!banner) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-12 max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ImageIcon className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Không tìm thấy banner</h2>
          <p className="text-gray-600 mb-6">Banner bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-300 transform hover:scale-105 font-medium"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  const statusConfig = {
    1: { label: "Đang hoạt động", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", icon: Eye },
    0: { label: "Đã tắt", color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-200", icon: EyeOff }
  };

  const StatusIcon = statusConfig[banner.status].icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.back()}
            className="group flex items-center gap-3 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-white"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-indigo-600 transition-colors" />
            <span className="font-semibold text-gray-700 group-hover:text-indigo-600 transition-colors">Quay lại</span>
          </button>
          
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/admin/banner/update/${id}`)}
              className="group flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Pencil className="w-5 h-5" />
              <span className="font-semibold">Chỉnh sửa</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Section */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-3 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></div>
                <h2 className="text-2xl font-bold text-gray-800">Hình ảnh Banner</h2>
              </div>
              
              {banner.image_url && !imageError ? (
                <div className="relative group">
                  <img
                    src={banner.image_url}
                    alt={banner.name}
                    onError={() => setImageError(true)}
                    className="w-full h-auto max-h-[500px] object-contain rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <ExternalLink className="w-8 h-8 text-white" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 rounded-2xl w-full h-64 transition-all duration-300 hover:border-indigo-300 hover:bg-indigo-50/50">
                  <ImageIcon className="w-16 h-16 mb-4 opacity-60" />
                  <p className="italic text-lg font-medium">Không có hình ảnh</p>
                </div>
              )}
            </div>

            {/* Status Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
              <div className={`flex items-center gap-4 p-4 rounded-2xl border-2 ${statusConfig[banner.status].border} ${statusConfig[banner.status].bg}`}>
                <div className="p-3 rounded-xl bg-white shadow-sm">
                  <StatusIcon className={`w-6 h-6 ${statusConfig[banner.status].color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700">Trạng thái</h3>
                  <p className={`text-lg font-bold ${statusConfig[banner.status].color}`}>
                    {statusConfig[banner.status].label}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Information Section */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-3 h-8 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full"></div>
                <h2 className="text-2xl font-bold text-gray-800">Thông tin Banner</h2>
              </div>

              <div className="space-y-6">
                {/* Name */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Tên Banner</h3>
                  <p className="text-2xl font-bold  bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    {banner.name}
                  </p>
                </div>

                {/* Description */}
                {banner.description && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Mô tả</h3>
                    <p className="text-gray-700 leading-relaxed bg-gray-50/50 rounded-xl p-4 border border-gray-200">
                      {banner.description}
                    </p>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 gap-4">
                  {/* Link */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50/50 border border-gray-200">
                    <div className="p-3 rounded-xl bg-blue-50">
                      <ExternalLink className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-gray-500">Liên kết</h3>
                      {banner.link ? (
                        <a
                          href={banner.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 font-medium hover:underline break-all"
                        >
                          {banner.link}
                        </a>
                      ) : (
                        <p className="text-gray-400 italic">Không có liên kết</p>
                      )}
                    </div>
                  </div>

                  {/* Position */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50/50 border border-gray-200">
                    <div className="p-3 rounded-xl bg-purple-50">
                      <MapPin className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-500">Vị trí</h3>
                      <p className="text-gray-800 font-semibold">{banner.position}</p>
                    </div>
                  </div>

                  {/* Sort Order */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50/50 border border-gray-200">
                    <div className="p-3 rounded-xl bg-amber-50">
                      <ListOrdered className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-500">Thứ tự hiển thị</h3>
                      <p className="text-gray-800 font-semibold text-xl">{banner.sort_order}</p>
                    </div>
                  </div>

                  {/* Created Date */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50/50 border border-gray-200">
                    <div className="p-3 rounded-xl bg-emerald-50">
                      <Calendar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-500">Ngày tạo</h3>
                      <p className="text-gray-800 font-medium">
                        {new Date(banner.created_at).toLocaleString('vi-VN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl shadow-2xl p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Hành động nhanh
              </h3>
              <div className="flex gap-3">
                <button
                  onClick={() => router.push(`/admin/banner/update/${id}`)}
                  className="flex-1 bg-white/20 hover:bg-white/30 text-white py-3 px-4 rounded-xl transition-all duration-300 backdrop-blur-sm font-medium text-center"
                >
                  Chỉnh sửa
                </button>
                <button
                  onClick={() => router.back()}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 px-4 rounded-xl transition-all duration-300 backdrop-blur-sm font-medium text-center"
                >
                  Quay lại danh sách
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}