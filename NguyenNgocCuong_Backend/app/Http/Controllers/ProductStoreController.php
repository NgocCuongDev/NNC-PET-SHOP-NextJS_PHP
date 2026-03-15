<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ProductStore;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Facades\Excel;
use App\Imports\ProductStoreImport;

class ProductStoreController extends Controller
{
    // Lấy danh sách nhập kho + phân trang
    public function index(Request $request)
    {
        $query = ProductStore::query()->with('product'); // Thêm with('product') để lấy quan hệ

        // Search tổng quát theo nhiều trường
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('product_id', 'like', '%' . $search . '%')
                    ->orWhere('price_root', 'like', '%' . $search . '%')
                    ->orWhere('qty', 'like', '%' . $search . '%')
                    // Thêm search theo tên sản phẩm
                    ->orWhereHas('product', function ($productQuery) use ($search) {
                        $productQuery->where('name', 'like', '%' . $search . '%');
                    });
            });
        }

        // Filter chính xác theo product_id
        if ($productId = $request->get('product_id')) {
            $query->where('product_id', intval($productId));
        }

        // Filter theo status
        if (!is_null($status = $request->get('status'))) {
            $query->where('status', intval($status));
        }

        $imports = $query->orderBy('id', 'desc')->paginate(10);

        return response()->json($imports);
    }
    // Thêm phiếu nhập kho
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:product,id',
            'price_root' => 'required|numeric|min:0',
            'qty' => 'required|integer|min:1',
        ]);

        $import = ProductStore::create([
            'product_id' => intval($request->product_id),
            'price_root' => floatval($request->price_root),
            'qty' => intval($request->qty),
            'created_by' => Auth::id() ?? 1,
            'status' => 1,
        ]);

        return response()->json([
            'message' => 'Nhập kho thành công',
            'data' => $import
        ]);
    }

    // Cập nhật phiếu nhập kho
    public function update(Request $request, $id)
    {
        $import = ProductStore::findOrFail($id);

        $request->validate([
            'price_root' => 'numeric|min:0',
            'qty' => 'integer|min:1',
            'status' => 'in:0,1'
        ]);

        $import->update([
            'price_root' => $request->price_root ?? $import->price_root,
            'qty' => $request->qty ?? $import->qty,
            'updated_by' => Auth::id() ?? 1,
            'status' => $request->status ?? $import->status,
        ]);

        return response()->json([
            'message' => 'Cập nhật phiếu nhập kho thành công',
            'data' => $import
        ]);
    }

    // Xoá phiếu nhập kho
    public function destroy($id)
    {
        $import = ProductStore::findOrFail($id);
        $import->delete();

        return response()->json(['message' => 'Xoá phiếu nhập kho thành công']);
    }

    //import excel
    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,csv,xls'
        ]);

        try {
            Excel::import(new ProductStoreImport, $request->file('file'));

            return response()->json([
                'message' => 'Import phiếu nhập kho thành công!'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Lỗi khi import file: ' . $e->getMessage()
            ], 500);
        }
    }
}
