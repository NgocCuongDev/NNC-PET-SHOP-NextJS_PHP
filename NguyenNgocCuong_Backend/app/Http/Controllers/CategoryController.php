<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use App\Models\Category;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Category::query()->select('id', 'name', 'slug', 'description', 'parent_id', 'status', 'image');

        // 🔎 Tìm kiếm theo tên hoặc slug
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                    ->orWhere('slug', 'like', "%$search%");
            });
        }

        // 🔁 Lọc trạng thái (all, 1, 0)
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // 🕒 Sắp xếp mới nhất
        $query->orderByDesc('id');

        // 📄 Phân trang (mặc định 10)
        $category = $query->paginate($request->get('limit', 10));

        return response()->json($category);
    }

    public function getIndex(Request $request)
    {
        $query = Category::query()->select('id', 'name', 'slug', 'description', 'parent_id', 'status', 'image');

        // 🔎 Tìm kiếm theo tên hoặc slug
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                    ->orWhere('slug', 'like', "%$search%");
            });
        }

        // 🔁 Lọc trạng thái (all, 1, 0)
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // 🕒 Sắp xếp mới nhất
        $query->orderByDesc('id');

        // 📄 Phân trang (mặc định 10)
        $category = $query->paginate($request->get('limit', 10));

        return response()->json($category);
    }

    /**
     * Lấy thông tin danh mục theo slug
     */
    public function getBySlug($slug)
    {
        // Tìm danh mục theo slug
        $category = Category::where('slug', $slug)->first();

        // Nếu không tìm thấy
        if (!$category) {
            return response()->json([
                'message' => 'Danh mục không tồn tại'
            ], 404);
        }

        return response()->json([
            'data' => $category
        ]);
    }

    public function show($slug)
    {
        $category = Category::where('slug', $slug)->firstOrFail();
        return response()->json($category);
    }

    // Thêm danh mục
   
    public function store(Request $request)
    {
        // 🎯 LOG DỮ LIỆU NHẬN ĐƯỢC
        Log::info('Category store request data:', $request->all());
        Log::info('Has parent_id:', ['has' => $request->has('parent_id')]);
        Log::info('Parent_id value:', ['value' => $request->parent_id]);

        $request->validate([
            'name'        => 'required|string|max:255',
            'slug'        => 'required|string|max:255|unique:category,slug',
            'description' => 'nullable|string',
            'image'       => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'status'      => 'nullable|in:0,1',
            'parent_id'   => 'required|integer|min:0'
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('uploads/category', 'public');
        }

        // 🎯 XỬ LÝ PARENT_ID
        $parentId = (int) $request->parent_id;

        $category = Category::create([
            'name'        => $request->name,
            'slug'        => $request->slug,
            'description' => $request->description,
            'image'       => $imagePath,
            'status'      => $request->status ?? 1,
            'parent_id'   => $parentId,
            'created_by'  => Auth::id() ?? 1,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thêm danh mục thành công!',
            'data'    => $category
        ], 201);
    }

    public function update(Request $request, $slug)
    {
        $category = Category::where('slug', $slug)->firstOrFail();

        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:category,slug,' . $category->id,
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'parent_id' => 'nullable|integer',
            'sort_order' => 'nullable|integer',
            'description' => 'nullable|string',
            'status' => 'required|boolean',
        ]);

        $category->name = $request->name;
        $category->slug = $request->slug;
        $category->parent_id = $request->parent_id ?? 0;
        $category->sort_order = $request->sort_order ?? 0;
        $category->description = $request->description;
        $category->status = $request->status;

        // upload ảnh
        if ($request->hasFile('image')) {
            if ($category->image && Storage::exists($category->image)) {
                Storage::delete($category->image);
            }
            $path = $request->file('image')->store('uploads/category', 'public');
            $category->image = $path;
        }

        $category->updated_by = Auth::id() ?? 1;
        $category->updated_at = now();
        $category->save();

        return redirect()->route('category.index')->with('success', 'Cập nhật danh mục thành công');
    }

    public function destroy($id)
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json([
                'message' => 'Danh mục không tồn tại'
            ], 404);
        }

        // Xóa ảnh trong storage/public
        if ($category->image && Storage::disk('public')->exists($category->image)) {
            Storage::disk('public')->delete($category->image);
        }

        $category->delete();

        return response()->json([
            'message' => 'Xóa danh mục thành công'
        ]);
    }
}
