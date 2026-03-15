<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Menu;
use App\Models\Category;
use App\Models\Topic;
use App\Models\Post;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class MenuController extends Controller
{
    // 📌 Danh sách menu + tìm kiếm + lọc
    public function index(Request $request)
    {
        $query = Menu::query();

        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }
        if ($request->has('type') && $request->type !== '') {
            $query->where('type', $request->type);
        }
        if ($request->has('keyword') && $request->keyword !== '') {
            $query->where('name', 'like', '%' . $request->keyword . '%');
        }

        $menus = $query->orderBy('sort_order', 'asc')->paginate(10);

        return response()->json($menus);
    }

    // 📌 Danh sách menu public (cho frontend)
    public function publicMenus(Request $request)
    {
        try {
            // Chỉ lấy menu active
            $query = Menu::where('status', 1);

            if ($request->has('type') && $request->type !== '') {
                $query->where('type', $request->type);
            }

            // Sắp xếp theo sort_order
            $menus = $query->orderBy('sort_order', 'asc')->get();

            Log::info('📋 Public menus fetched:', ['count' => $menus->count()]);

            return response()->json([
                'success' => true,
                'data' => $menus
            ]);
        } catch (\Exception $e) {
            Log::error('❌ Error fetching public menus:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Lỗi khi tải menu',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // 📌 Thêm menu
    public function store(Request $request)
    {
        Log::info('📥 Menu store request:', $request->all());
        $request->validate([
            'type' => 'required|in:category,topic,page,custom',
            'name' => 'required_if:type,custom|max:255',
            'link' => 'required_if:type,custom|max:500',
            'table_id' => 'nullable|integer',
            'parent_id' => 'nullable|integer', // Bỏ exists rule
            'sort_order' => 'nullable|integer',
            'status' => 'nullable|boolean'
        ]);

        $menu = new Menu();
        $menu->type = $request->type;
        $menu->parent_id = $request->parent_id ?? 0;
        $menu->sort_order = $request->sort_order ?? 0;
        $menu->status = $request->status ?? 1;
        $menu->created_by = Auth::id() ?? 1;

        // Kiểm tra parent_id có hợp lệ không (phải = 0 hoặc tồn tại trong menu)
        if ($request->parent_id && $request->parent_id != 0) {
            $parentMenu = Menu::find($request->parent_id);
            if (!$parentMenu) {
                return response()->json(['message' => 'Menu cha không tồn tại'], 422);
            }
        }

        switch ($request->type) {
            case 'category':
                $category = Category::find($request->table_id);
                if (!$category) {
                    return response()->json(['message' => 'Danh mục không tồn tại'], 404);
                }
                $menu->name = $category->name;
                $menu->link = "/san-pham/" . $category->slug;
                $menu->table_id = $category->id;
                break;

            case 'topic':
                $topic = Topic::find($request->table_id);
                if (!$topic) {
                    return response()->json(['message' => 'Chủ đề không tồn tại'], 404);
                }
                $menu->name = $topic->name;
                $menu->link = "/tin-tuc/" . $topic->slug;
                $menu->table_id = $topic->id;
                break;

            case 'page':
                $page = Post::where('type', 'page')->find($request->table_id);
                if (!$page) {
                    return response()->json(['message' => 'Trang không tồn tại'], 404);
                }
                $menu->name = $page->title;
                $menu->link = "/" . $page->slug;
                $menu->table_id = $page->id;
                break;

            case 'custom':
                $menu->name = $request->name;
                $menu->link = $request->link;
                $menu->table_id = $request->table_id ?? 0;
                break;
        }

        $menu->save();

        return response()->json(['message' => 'Thêm menu thành công', 'data' => $menu]);
    }

    // 📌 Cập nhật menu
    public function update(Request $request, $id)
    {
        $menu = Menu::findOrFail($id);

        $menu->name = $request->name ?? $menu->name;
        $menu->link = $request->link ?? $menu->link;
        $menu->parent_id = $request->parent_id ?? $menu->parent_id;
        $menu->sort_order = $request->sort_order ?? $menu->sort_order;
        $menu->status = $request->status ?? $menu->status;
        $menu->updated_by = Auth::id() ?? 1;

        $menu->save();

        return response()->json(['message' => 'Cập nhật menu thành công', 'data' => $menu]);
    }

    public function show($id)
    {
        try {
            $menu = Menu::find($id);
            if (!$menu) {
                return response()->json(['error' => 'Menu not found'], 404);
            }
            return response()->json($menu, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    // 📌 Xóa menu
    public function destroy($id)
    {
        $menu = Menu::findOrFail($id);
        $menu->delete();

        return response()->json(['message' => 'Xóa menu thành công']);
    }
}
