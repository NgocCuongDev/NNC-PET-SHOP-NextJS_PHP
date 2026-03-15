<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Banner;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class BannerController extends Controller
{
    public function slideshowBanners()
    {
        $banners = Banner::query()
            ->where('status', 1)
            ->where('position', 'slideshow')
            ->orderBy('sort_order', 'asc')
            ->get();

        return response()->json($banners);
    }
    // Lấy danh sách banner + lọc + phân trang + tìm kiếm
    public function index(Request $request)
    {
        $query = Banner::query();

        // filter status (nếu truyền vào, vd: ?status=1 hoặc ?status=0)
        if (!is_null($request->get('status'))) {
            $query->where('status', $request->get('status'));
        }

        if ($search = $request->get('search')) {
            $query->where('name', 'like', "%$search%");
        }

        if ($position = $request->get('position')) {
            $query->where('position', $position);
        }

        $banners = $query->orderBy('id', 'desc')->paginate(10);

        // thêm full url ảnh
        $banners->getCollection()->transform(function ($banner) {
            // nếu ảnh nằm trong storage/app/public/uploads/...
            $banner->image_url = asset('storage/' . $banner->image);
            return $banner;
        });
        return response()->json($banners);
    }


    // Lấy chi tiết banner theo id
    public function show($id)
    {
        $banner = Banner::findOrFail($id);
        $banner->image_url = asset('storage/' . $banner->image); // thêm full url
        return response()->json($banner);
    }

    // Tạo mới banner
    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'image'       => 'required|file|image|mimes:jpg,jpeg,png,webp|max:2048',
            'link'        => 'nullable|string|max:255',
            'position'    => 'required|string|max:50',
            'sort_order'  => 'nullable|integer',
            'description' => 'nullable|string',
            'status'      => 'required|integer|in:0,1'
        ]);

        // upload ảnh vào storage/app/public/uploads/banners
        $imagePath = $request->file('image')->store('uploads/banners', 'public');

        $banner = Banner::create([
            'name'        => $request->name,
            'image'       => $imagePath,
            'link'        => $request->link,
            'position'    => $request->position,
            'sort_order'  => $request->sort_order ?? 0,
            'description' => $request->description,
            'status'      => $request->status,
            'created_by'  => Auth::id() ?? 1,
        ]);

        $banner->image_url = asset('storage/' . $banner->image);

        return response()->json([
            'message' => 'Banner created successfully',
            'data'    => $banner
        ], 201);
    }

    // Cập nhật banner
    public function update(Request $request, $id)
    {
        $banner = Banner::findOrFail($id);

        // Validate dữ liệu
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'link' => 'nullable|string|max:255',
            'position' => 'required|string|max:50',
            'sort_order' => 'nullable|integer',
            'description' => 'nullable|string',
            'status' => 'required|integer|in:0,1',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        // Cập nhật thông tin text
        $banner->name = $validated['name'];
        $banner->link = $validated['link'] ?? null;
        $banner->position = $validated['position'];
        $banner->sort_order = $validated['sort_order'] ?? 0;
        $banner->description = $validated['description'] ?? null;
        $banner->status = $validated['status'];

        // Nếu có upload ảnh mới
        if ($request->hasFile('image')) {
            // xóa ảnh cũ nếu có
            if ($banner->image && Storage::disk('public')->exists($banner->image)) {
                Storage::disk('public')->delete($banner->image);
            }

            // lưu ảnh mới
            $path = $request->file('image')->store('uploads/banners', 'public');
            $banner->image = $path;
        }

        $banner->updated_by = Auth::id() ?? null;
        $banner->save();

        // trả về JSON kèm link ảnh đầy đủ
        $banner->image_url = asset('storage/' . $banner->image);

        return response()->json([
            'message' => 'Cập nhật banner thành công',
            'data' => $banner,
        ]);
    }
    // Xóa banner
    public function destroy($id)
    {
        $banner = Banner::findOrFail($id);

        // xóa ảnh trên disk nếu có
        if ($banner->image && Storage::disk('public')->exists($banner->image)) {
            Storage::disk('public')->delete($banner->image);
        }

        $banner->delete();

        return response()->json(null, 204);
    }
}
