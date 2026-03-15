<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Topic;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;

class TopicController extends Controller
{
    // Danh sách có phân trang, tìm kiếm, lọc
    public function index(Request $request)
    {
        $query = Topic::query();

        // Tìm kiếm theo tên
        if ($request->has('keyword')) {
            $query->where('name', 'LIKE', "%" . $request->keyword . "%");
        }

        // Lọc theo trạng thái
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $topics = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($topics);
    }

    // Danh sách có phân trang, tìm kiếm, lọc
    public function index_client(Request $request)
    {
        $query = Topic::query();

        // Tìm kiếm theo tên
        if ($request->has('keyword')) {
            $query->where('name', 'LIKE', "%" . $request->keyword . "%");
        }

        // Lọc theo trạng thái
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $topics = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($topics);
    }

    // Thêm chủ đề
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $topic = Topic::create([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'sort_order' => $request->sort_order ?? 0,
            'description' => $request->description,
            'status' => $request->status ?? 1,
            'created_by' => Auth::id() ?? 1
        ]);

        return response()->json(['message' => 'Thêm chủ đề thành công', 'data' => $topic]);
    }

    // Cập nhật chủ đề
    public function update(Request $request, $id)
    {
        $topic = Topic::findOrFail($id);

        $topic->update([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'sort_order' => $request->sort_order,
            'description' => $request->description,
            'status' => $request->status,
            'updated_by' => Auth::id() ?? 1
        ]);

        return response()->json(['message' => 'Cập nhật chủ đề thành công', 'data' => $topic]);
    }

    public function show($id)
    {
        $topic = Topic::findOrFail($id);
        return response()->json(['data' => $topic]);
    }


    // Xóa chủ đề
    public function destroy($id)
    {
        $topic = Topic::findOrFail($id);
        $topic->delete();

        return response()->json(['message' => 'Xóa chủ đề thành công']);
    }
}
