<?php

namespace App\Imports;

use App\Models\ProductStore;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ProductStoreImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['product_id']) || empty($row['qty'])) {
            return null; // bỏ qua dòng trống
        }

        return new ProductStore([
            'product_id' => intval($row['product_id']),
            'price_root' => floatval($row['price_root'] ?? 0),
            'qty' => intval($row['qty']),
            'status' => intval($row['status'] ?? 1),
            'created_by' => Auth::id() ?? 1,
        ]);
    }
}
