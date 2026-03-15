<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Post;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class PostController extends Controller
{
    /**
     * Danh sách bài viết (phân trang, lọc, tìm kiếm)
     */
    public function index(Request $request)
    {
        $query = Post::with(['topic:id,name,slug']); // chỉ load các cột cần thiết trong bảng topic

        // Tìm kiếm theo tiêu đề
        if ($request->filled('keyword')) {
            $query->where('title', 'like', '%' . $request->keyword . '%');
        }

        // Lọc theo topic_id
        if ($request->filled('topic_id')) {
            $query->where('topic_id', $request->topic_id);
        }

        // Lọc theo trạng thái
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $posts = $query->orderBy('created_at', 'desc')->paginate(2);

        return response()->json($posts);
    }

    public function get_all_post(Request $request)
    {
        $posts = Post::where('status', 1)
            ->with(['topic:id,name,slug']) // Load relationship với topic
            ->select('id', 'title', 'slug', 'image', 'description', 'created_at', 'topic_id') // Thêm topic_id
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($posts);
    }

    /**
     * Lấy danh sách các Page (post_type = "page")
     */
    public function getPages(Request $request)
    {
        $query = Post::where('post_type', 'page');

        // Cho phép lọc theo status (optional)
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Nếu muốn tìm kiếm theo title
        if ($request->filled('keyword')) {
            $query->where('title', 'like', '%' . $request->keyword . '%');
        }

        $pages = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($pages);
    }


    /**
     * Xem chi tiết bài viết
     */
    public function show($id)
    {
        $post = Post::with('topic')->findOrFail($id);
        return response()->json($post);
    }

    /**
     * Thêm bài viết
     */
    public function store(Request $request)
    {
        $request->validate([
            'title'       => 'required|string|max:255',
            'topic_id'    => 'required|integer|exists:topic,id',
            'content'     => 'required|string',
            'description' => 'nullable|string',
            'image'       => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'post_type'   => 'required|string',
            'status'      => 'nullable|integer|in:0,1',
        ]);

        $data = $request->only([
            'title',
            'topic_id',
            'content',
            'description',
            'post_type',
            'status'
        ]);

        $data['slug'] = Str::slug($request->title);
        $data['created_by'] = Auth::id() ?? 1;
        $data['status'] = $request->status ?? 1;

        // ✅ Xử lý upload ảnh
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('uploads/posts', 'public');
            $data['image'] = $path; // chỉ lưu string path vào DB
        }

        $post = Post::create($data);

        return response()->json([
            'message' => 'Thêm bài viết thành công',
            'data'    => $post
        ], 201);
    }

    /**
     * Cập nhật bài viết
     */
    public function update(Request $request, $id)
    {
        $post = Post::findOrFail($id);

        $request->validate([
            'title'       => 'required|string|max:255',
            'topic_id'    => 'required|integer|exists:topic,id',
            'content'     => 'required|string',
            'description' => 'nullable|string',
            'image'       => 'nullable',
            'post_type'   => 'required|string',
            'status'      => 'nullable|integer|in:0,1',
        ]);

        $imagePath = $post->image;

        // Nếu có file upload mới thì xử lý
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('posts', 'public');
        }
        // Nếu gửi chuỗi URL (ảnh cũ) thì giữ nguyên, không validate kiểu "image"
        elseif (is_string($request->image)) {
            $imagePath = $request->image;
        }

        $post->update([
            'topic_id'    => $request->topic_id,
            'title'       => $request->title,
            'slug'        => Str::slug($request->title),
            'image'       => $imagePath,
            'content'     => $request->content,
            'description' => $request->description,
            'post_type'   => $request->post_type,
            'updated_by'  => Auth::id() ?? 1,
            'status'      => $request->status ?? 1,
        ]);

        return response()->json([
            'message' => 'Cập nhật bài viết thành công',
            'data'    => $post
        ]);
    }


    /**
     * Xóa bài viết
     */
    public function destroy($id)
    {
        $post = Post::findOrFail($id);

        if ($post->image) {
            // Nếu lưu URL đầy đủ
            $path = str_replace(url('/storage') . '/', '', $post->image);

            if (Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
            }
        }

        $post->delete();

        return response()->json(['message' => 'Xóa bài viết thành công']);
    }
}