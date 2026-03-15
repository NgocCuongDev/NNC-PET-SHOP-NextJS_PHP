// src/app/(admin)/settings/add/page.js
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addSetting } from '../../../api/apiSetting';
import Link from 'next/link';

export default function AddSettingPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        site_name: '',
        email: '',
        phone: '',
        hotline: '',
        address: '',
        status: true
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.site_name.trim()) {
            newErrors.site_name = 'Tên site là bắt buộc';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email là bắt buộc';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email không đúng định dạng';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Số điện thoại là bắt buộc';
        } else if (!/^[0-9+\-\s()]+$/.test(formData.phone)) {
            newErrors.phone = 'Số điện thoại không hợp lệ';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Địa chỉ là bắt buộc';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            await addSetting(formData);

            // Hiển thị thông báo thành công
            alert('Tạo setting mới thành công!');

            // Quay lại trang danh sách settings
            router.push('/admin/setting');

        } catch (error) {
            console.error('Lỗi khi tạo setting:', error);

            // Hiển thị lỗi chi tiết
            if (error.message.includes('SQL') || error.message.includes('column')) {
                alert('Lỗi database! Vui lòng kiểm tra lại migration.');
            } else {
                alert(error.message || 'Có lỗi xảy ra khi tạo setting! Vui lòng thử lại.');
            }
        } finally {
            setLoading(false);
        }
    };
    

    const handleReset = () => {
        setFormData({
            site_name: '',
            email: '',
            phone: '',
            hotline: '',
            address: '',
            status: true
        });
        setErrors({});
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 py-8">
            <div className="max-w-4xl mx-auto px-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <Link
                                href="/settings"
                                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium mb-4 transition-colors"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Quay lại danh sách
                            </Link>
                            <h1 className="text-3xl font-bold text-slate-800">Thêm Setting Mới</h1>
                            <p className="text-slate-600 mt-2">
                                Tạo cài đặt mới cho hệ thống của bạn
                            </p>
                        </div>

                        <div className="flex items-center space-x-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${formData.status
                                    ? 'bg-green-100 text-green-800 border border-green-200'
                                    : 'bg-orange-100 text-orange-800 border border-orange-200'
                                }`}>
                                {formData.status ? 'Sẽ kích hoạt' : 'Sẽ tắt'}
                            </span>
                        </div>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                                1
                            </div>
                            <div className="w-24 h-1 bg-blue-600 mx-2"></div>
                            <div className="w-10 h-10 bg-slate-300 text-slate-600 rounded-full flex items-center justify-center font-semibold">
                                2
                            </div>
                            <div className="w-24 h-1 bg-slate-300 mx-2"></div>
                            <div className="w-10 h-10 bg-slate-300 text-slate-600 rounded-full flex items-center justify-center font-semibold">
                                3
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Container */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                    {/* Form Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-white">Thông tin Setting</h2>
                                <p className="text-blue-100 mt-1">
                                    Điền đầy đủ thông tin để tạo setting mới
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form Content */}
                    <form onSubmit={handleSubmit} className="p-8">
                        <div className="space-y-8">
                            {/* Site Information */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6 pb-3 border-b border-slate-200">
                                    Thông tin Website
                                </h3>

                                <div className="grid grid-cols-1 gap-6">
                                    {/* Site Name */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-3">
                                            Tên Site <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="site_name"
                                            value={formData.site_name}
                                            onChange={handleChange}
                                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${errors.site_name ? 'border-red-300 bg-red-50' : 'border-slate-300'
                                                }`}
                                            placeholder="VD: Shop Công Nghệ 24h"
                                        />
                                        {errors.site_name && (
                                            <p className="text-red-600 text-sm mt-2 flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {errors.site_name}
                                            </p>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-3">
                                            Email <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${errors.email ? 'border-red-300 bg-red-50' : 'border-slate-300'
                                                }`}
                                            placeholder="VD: support@shopcongnghe24h.com"
                                        />
                                        {errors.email && (
                                            <p className="text-red-600 text-sm mt-2 flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6 pb-3 border-b border-slate-200">
                                    Thông tin Liên hệ
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Phone */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-3">
                                            Điện thoại <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${errors.phone ? 'border-red-300 bg-red-50' : 'border-slate-300'
                                                }`}
                                            placeholder="VD: 0909123456"
                                        />
                                        {errors.phone && (
                                            <p className="text-red-600 text-sm mt-2 flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    {/* Hotline */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-3">
                                            Hotline
                                        </label>
                                        <input
                                            type="tel"
                                            name="hotline"
                                            value={formData.hotline}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                            placeholder="VD: 1800-123-456"
                                        />
                                        <p className="text-slate-500 text-sm mt-2">
                                            Hotline miễn phí (tùy chọn)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Address Information */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6 pb-3 border-b border-slate-200">
                                    Địa chỉ
                                </h3>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-3">
                                        Địa chỉ đầy đủ <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        rows={4}
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none ${errors.address ? 'border-red-300 bg-red-50' : 'border-slate-300'
                                            }`}
                                        placeholder="VD: 123 Đường ABC, Phường XYZ, Quận 1, TP.HCM"
                                    />
                                    {errors.address && (
                                        <p className="text-red-600 text-sm mt-2 flex items-center">
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            {errors.address}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Status */}
                            <div className="bg-slate-50 rounded-xl p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-semibold text-slate-800 mb-1">Trạng thái Setting</h4>
                                        <p className="text-slate-600 text-sm">
                                            Cho phép setting này hoạt động ngay sau khi tạo
                                        </p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="status"
                                            checked={formData.status}
                                            onChange={handleChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-between pt-8 mt-8 border-t border-slate-200">
                            <div className="flex space-x-3">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-6 py-3 text-slate-700 hover:text-slate-900 font-medium rounded-xl border border-slate-300 hover:border-slate-400 transition-colors flex items-center space-x-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span>Xóa form</span>
                                </button>

                                <Link
                                    href="/settings"
                                    className="px-6 py-3 text-slate-700 hover:text-slate-900 font-medium rounded-xl border border-slate-300 hover:border-slate-400 transition-colors flex items-center space-x-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    <span>Hủy bỏ</span>
                                </Link>
                            </div>

                            <div className="flex space-x-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3 min-w-[140px] justify-center"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            <span>Đang tạo...</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span>Tạo Setting</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Quick Tips */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
                    <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h4 className="font-semibold text-blue-800 mb-2">Mẹo khi tạo Setting</h4>
                            <ul className="text-blue-700 text-sm space-y-1">
                                <li>• Đảm bảo email và số điện thoại chính xác để nhận thông báo</li>
                                <li>• Địa chỉ nên ghi đầy đủ và chi tiết để khách hàng dễ tìm</li>
                                <li>• Có thể tắt setting nếu chưa muốn sử dụng ngay</li>
                                <li>• Có thể tạo nhiều setting cho các chi nhánh khác nhau</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}