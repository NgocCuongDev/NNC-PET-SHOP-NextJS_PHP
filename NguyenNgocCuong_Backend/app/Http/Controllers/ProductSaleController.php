<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ProductSale;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Facades\Excel;
use App\Imports\ProductSaleImport;
use Illuminate\Support\Facades\Log;

class ProductSaleController extends Controller
{
    // ================== DANH SÁCH (TÌM KIẾM + LỌC + PHÂN TRANG) ==================
    public function index(Request $request)
    {
        $query = ProductSale::with('product');

        // Tìm kiếm theo tên khuyến mãi hoặc tên sản phẩm
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhereHas('product', fn($q2) => $q2->where('name', 'like', "%{$search}%"));
            });
        }

        // Lọc theo trạng thái (0: hết hạn, 1: đang áp dụng)
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Phân trang 10 bản ghi / trang
        $sales = $query->orderBy('date_begin', 'desc')->paginate(10);

        // Nếu gọi API trả JSON
        if ($request->wantsJson()) {
            return response()->json($sales);
        }

        return response()->json($sales);
    }
    // INDEX CLIENT 
    public function saleIndex(Request $request)
    {
        // Sửa eager loading - chỉ load product và attributes của product
        $query = ProductSale::with(['product.attributes']);

        // Tìm kiếm theo tên khuyến mãi hoặc tên sản phẩm
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhereHas('product', fn($q2) => $q2->where('name', 'like', "%{$search}%"));
            });
        }

        // Lọc theo trạng thái (0: hết hạn, 1: đang áp dụng)
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Phân trang 10 bản ghi / trang
        $sales = $query->orderBy('date_begin', 'desc')->paginate(10);

        // Transform data để bao gồm thông tin attributes từ product
        $sales->getCollection()->transform(function ($sale) {
            return [
                'id' => $sale->id,
                'name' => $sale->name,
                'product_id' => $sale->product_id,
                'price_sale' => $sale->price_sale,
                'date_begin' => $sale->date_begin,
                'date_end' => $sale->date_end,
                'created_by' => $sale->created_by,
                'updated_by' => $sale->updated_by,
                'status' => $sale->status,
                'product' => $sale->product,
                'attributes' => $sale->product ? $sale->product->attributes : [], // Lấy attributes từ product
                'is_active' => $sale->isActive()
            ];
        });

        return response()->json($sales);
    }


    // ================== LƯU TẠO ==================
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'       => 'required|string|max:255',
            'product_id' => 'required|exists:product,id',
            'price_sale' => 'required|numeric|min:0',
            'date_begin' => 'required|date',
            'date_end'   => 'required|date|after_or_equal:date_begin',
        ]);

        $validated['created_by'] = Auth::id() ?? 1;

        $sale = ProductSale::create($validated);

        return response()->json([
            'message' => 'Thêm khuyến mãi thành công!',
            'data'    => $sale,
        ]);
    }


    // ================== SHOW ==================
    public function show($id)
    {
        $prosale = ProductSale::with('product')->findOrFail($id);
        return response()->json($prosale);
    }

    // ================== CẬP NHẬT ==================
    public function update(Request $request, $id)
    {
        $prosale = ProductSale::findOrFail($id);

        $validated = $request->validate([
            'name'       => 'required|string|max:255',
            'product_id' => 'required|exists:product,id',
            'price_sale' => 'required|numeric|min:0',
            'date_begin' => 'required|date',
            'date_end'   => 'required|date|after_or_equal:date_begin',
            'status'     => 'required|boolean',
        ]);

        $validated['updated_by'] = Auth::id() ?? 1;

        $prosale->update($validated);

        return response()->json([
            'message' => 'Cập nhật phiếu nhập kho thành công',
            'data' => $prosale
        ]);
    }

    // ================== XÓA ==================
    public function destroy($id)
    {
        $prosale = ProductSale::findOrFail($id);
        $prosale->delete();

        return response()->json([
            'message' => 'Xóa danh mục thành công'
        ]);
    }

    // ================== IMPORT TỪ EXCEL NÂNG CAO ==================
   // ================== IMPORT TỪ EXCEL NÂNG CAO ==================
public function import(Request $request)
{
    $request->validate([
        'file' => 'required|file|mimes:xlsx,csv',
    ]);

    try {
        $import = new ProductSaleImport();
        Excel::import($import, $request->file('file'));

        $errors = $import->getErrors();
        $successCount = $import->getSuccessCount();
        
        if (!empty($errors)) {
            return response()->json([
                'message' => "Import hoàn thành: {$successCount} thành công, " . count($errors) . " lỗi",
                'success_count' => $successCount,
                'error_count' => count($errors),
                'errors' => $errors
            ], 200); // Trả về 200 để hiển thị thông báo lỗi chi tiết
        }

        return response()->json([
            'message' => "✅ Import thành công! Đã thêm {$successCount} khuyến mãi",
            'success_count' => $successCount
        ], 200);

    } catch (\Exception $e) {
        Log::error('Import failed: ' . $e->getMessage());
        
        return response()->json([
            'message' => '❌ Import thất bại: ' . $e->getMessage()
        ], 422);
    }
}
}
