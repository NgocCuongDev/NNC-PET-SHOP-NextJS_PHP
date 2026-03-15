<?php

namespace App\Imports;

use App\Models\ProductSale;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class ProductSaleImport implements ToModel, WithHeadingRow
{
    private $errors = [];
    private $successCount = 0;

    public function model(array $row)
    {
        try {
            // Bỏ qua dòng trống
            if (empty($row['name']) || empty($row['product_id'])) {
                $this->errors[] = "❌ Dòng bị bỏ qua - Thiếu tên hoặc product_id";
                return null;
            }

            // Kiểm tra product_id có tồn tại không
            $productId = (int) $row['product_id'];
            $productExists = Product::where('id', $productId)->exists();

            if (!$productExists) {
                $this->errors[] = "❌ '{$row['name']}' - Product ID {$productId} không tồn tại trong hệ thống";
                return null;
            }

            // Xử lý ngày tháng
            $dateBegin = $this->convertDate($row['date_begin'] ?? null);
            $dateEnd = $this->convertDate($row['date_end'] ?? null);

            if (!$dateBegin) {
                $this->errors[] = "❌ '{$row['name']}' - Ngày bắt đầu không hợp lệ: " . ($row['date_begin'] ?? 'NULL');
                return null;
            }

            if (!$dateEnd) {
                $this->errors[] = "❌ '{$row['name']}' - Ngày kết thúc không hợp lệ: " . ($row['date_end'] ?? 'NULL');
                return null;
            }

            // Kiểm tra ngày kết thúc phải sau ngày bắt đầu
            if ($dateEnd < $dateBegin) {
                $this->errors[] = "❌ '{$row['name']}' - Ngày kết thúc phải sau ngày bắt đầu";
                return null;
            }

            $this->successCount++;

            Log::info("✅ Thêm khuyến mãi thành công: {$row['name']}");

            return new ProductSale([
                'name' => $row['name'],
                'product_id' => $productId,
                'price_sale' => (float) $row['price_sale'],
                'date_begin' => $dateBegin,
                'date_end' => $dateEnd,
                'status' => 1,
                'created_by' => Auth::id() ?? 1,
            ]);

        } catch (\Exception $e) {
            $this->errors[] = "❌ '{$row['name']}' - Lỗi hệ thống: " . $e->getMessage();
            Log::error("Import error for {$row['name']}: " . $e->getMessage());
            return null;
        }
    }

    private function convertDate($dateValue)
    {
        if (empty($dateValue)) {
            return null;
        }

        try {
            if (is_numeric($dateValue)) {
                return Carbon::instance(\PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateValue))
                    ->format('Y-m-d');
            } else {
                // Xử lý nhiều định dạng ngày
                $dateString = str_replace('/', '-', $dateValue);
                return Carbon::parse($dateString)->format('Y-m-d');
            }
        } catch (\Exception $e) {
            Log::error("Date conversion error: {$dateValue} - " . $e->getMessage());
            return null;
        }
    }

    // ✅ THÊM METHOD getErrors
    public function getErrors()
    {
        return $this->errors;
    }

    // ✅ THÊM METHOD getSuccessCount
    public function getSuccessCount()
    {
        return $this->successCount;
    }

    // ✅ THÊM METHOD getTotalProcessed (tùy chọn)
    public function getTotalProcessed()
    {
        return $this->successCount + count($this->errors);
    }
}