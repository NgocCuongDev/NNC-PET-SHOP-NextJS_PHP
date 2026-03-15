"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import axios from "axios";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  // Fetch dữ liệu khi query thay đổi
  useEffect(() => {
    if (!query) {
      setResults([]);
      setTotalPages(1);
      setCurrentPage(1);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        // Thay URL này bằng API thực tế của bạn
        const res = await axios.get(`/api/products?search=${query}`);
        setResults(res.data || []);
        setTotalPages(Math.ceil((res.data?.length || 0) / itemsPerPage));
        setCurrentPage(1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(fetchResults, 300); // Debounce 300ms
    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Kết quả theo trang hiện tại
  const paginatedResults = results.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Input tìm kiếm */}
      <div className="relative">
        <input
          type="text"
          placeholder="Bạn tìm gì hôm nay?"
          className="w-full rounded-full pl-5 pr-12 py-3 text-gray-800 bg-white shadow-lg border border-transparent focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400 transition"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="absolute right-3 top-1/2 -translate-y-1/2 text-green-700 hover:text-green-900">
          <Search size={22} />
        </button>
      </div>

      {/* Dropdown kết quả */}
      {query && (
        <div className="absolute top-full mt-2 w-full bg-white shadow-xl rounded-xl border border-green-100 overflow-hidden z-50 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-gray-500">Đang tìm kiếm...</div>
          ) : paginatedResults.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Không có kết quả</div>
          ) : (
            <>
              {paginatedResults.map((item, idx) => (
                <Link
                  key={idx}
                  href={`/san-pham/${item.slug}`}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-green-50 transition"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div>
                    <div className="font-semibold text-green-900">{item.name}</div>
                    <div className="text-sm text-gray-500">{item.price}₫</div>
                  </div>
                </Link>
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 p-2 border-t border-green-100">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="px-2 py-1 rounded hover:bg-green-100 disabled:text-gray-400 disabled:hover:bg-transparent"
                  >
                    Trước
                  </button>
                  <span className="px-2 py-1 text-green-900">
                    {currentPage}/{totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="px-2 py-1 rounded hover:bg-green-100 disabled:text-gray-400 disabled:hover:bg-transparent"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
