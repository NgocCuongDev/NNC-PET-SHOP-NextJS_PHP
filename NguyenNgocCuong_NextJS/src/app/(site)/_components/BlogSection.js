"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { getPosts } from "../api/apiPost";
import { IMAGE_URL } from "../../config";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const item = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function BlogSection() {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getPosts();
      // Chuẩn hoá dữ liệu từ API Laravel
      const mapped = data.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        image: `${IMAGE_URL}${p.image}`,
        excerpt: p.description,
        date: new Date(p.created_at).toLocaleDateString("vi-VN"),
        author: "Admin",
      }));
      setBlogs(mapped);
    };
    fetchData();
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      {/* Tiêu đề */}
      <motion.h2
        className="text-3xl md:text-4xl font-extrabold text-center mb-12 
                   bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 
                   bg-clip-text text-transparent"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.6 }}
      >
        📰 Bài viết mới nhất
        <span
          className="block mt-3 h-1 w-24 mx-auto 
                        bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 
                        rounded-full"
        ></span>
      </motion.h2>

      {/* Grid bài viết */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false, amount: 0.2 }}
        className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
      >
        {blogs.map((post) => (
          <motion.div
            key={post.id}
            variants={item}
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl 
                       transition-all overflow-hidden flex flex-col"
            whileHover={{ y: -5 }}
          >
            {/* Ảnh */}
            <div className="relative h-48 w-full overflow-hidden">
              <Image
                src={post.image}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>

            {/* Nội dung */}
            <div className="p-5 flex flex-col flex-1">
              <div className="text-sm text-gray-500 flex items-center gap-3 mb-2">
                <span>✍ {post.author}</span>
                <span>📅 {post.date}</span>
              </div>

              <Link href={`/bai-viet/${post.slug}`}>
                <h3 className="font-semibold text-lg text-gray-800 line-clamp-2 group-hover:text-pink-600 transition-colors">
                  {post.title}
                </h3>
              </Link>

              <p className="text-gray-600 mt-2 text-sm line-clamp-3">
                {post.excerpt}
              </p>

              <div className="mt-auto pt-4">
                <Link
                  href={`/chi-tiet-bai-viet/${post.slug}`}
                  className="inline-block bg-pink-500 text-white px-4 py-2 rounded-full 
                             text-sm font-medium hover:bg-pink-600 transition-colors"
                >
                  Đọc thêm →
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Nút xem thêm */}
      <motion.div
        className="text-center mt-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <Link
          href="/bai-viet"
          className="inline-block px-6 py-3 border border-pink-500 text-pink-500 
                     font-semibold rounded-full hover:bg-pink-50 transition-colors"
        >
          Xem tất cả bài viết
        </Link>
      </motion.div>
    </section>
  );
}
