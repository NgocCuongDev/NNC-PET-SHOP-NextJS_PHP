<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Attribute;

class AttributeController extends Controller
{
    // Lấy danh sách attributes
    public function index()
    {
        $attributes = Attribute::orderBy('id', 'desc')->get();
        return response()->json($attributes);
    }

    // Thêm attribute mới
    public function store(Request $request)
    {
        $request->validate(['name' => 'required|string|max:191',]);
        $attribute = Attribute::create(['name' => $request->name,]);
        return response()->json(['message' => 'Thêm thuộc tính thành công', 'data' => $attribute,], 201);
    }

    // Xem chi tiết attribute
    public function show($id)
    {
        $attribute = Attribute::findOrFail($id);
        return response()->json(['data' => $attribute]);
    }

    // Cập nhật attribute
    public function update(Request $request, $id)
    {
        $attr = Attribute::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:191',
        ]);

        $attr->update([
            'name' => $request->name,
        ]);

        return response()->json([
            'message' => 'Cập nhật thành công',
            'data' => $attr
        ]);
    }

    // Xóa attribute
    public function destroy($id)
    {
        $attr = Attribute::findOrFail($id);
        $attr->delete();

        return response()->json([
            'message' => 'Xóa thành công'
        ]);
    }
}
