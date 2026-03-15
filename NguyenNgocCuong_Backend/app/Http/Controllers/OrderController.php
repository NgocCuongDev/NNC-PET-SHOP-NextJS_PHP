<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\OrderDetail;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\OrderDetailAttribute;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class OrderController extends Controller
{
    // ==================== DANH SÁCH ĐƠN HÀNG ====================
    public function index(Request $request)
    {
        try {
            $query = Order::with(['user', 'orderdetails.product']);

            // Tìm kiếm theo tên, email, phone
            if ($request->filled('keyword')) {
                $keyword = $request->keyword;
                $query->where(function ($q) use ($keyword) {
                    $q->where('name', 'LIKE', "%$keyword%")
                        ->orWhere('email', 'LIKE', "%$keyword%")
                        ->orWhere('phone', 'LIKE', "%$keyword%");
                });
            }

            // Lọc theo trạng thái
            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            // Lọc theo user
            if ($request->filled('user_id')) {
                $query->where('user_id', $request->user_id);
            }

            // Lọc theo khoảng ngày
            if ($request->filled('date_from') && $request->filled('date_to')) {
                $query->whereBetween('created_at', [$request->date_from, $request->date_to]);
            }

            $orders = $query->orderBy('created_at', 'desc')->paginate(10);

            // TRANSFORM DATA VÀ THÊM URL ẢNH ĐẦY ĐỦ
            $transformedOrders = $orders->getCollection()->map(function ($order) {
                $totalAmount = 0;
                $orderItems = [];

                if ($order->orderdetails && $order->orderdetails->count() > 0) {
                    foreach ($order->orderdetails as $detail) {
                        $itemTotal = ($detail->price ?? 0) * ($detail->qty ?? 1);
                        $totalAmount += $itemTotal;

                        // LẤY URL ẢNH ĐẦY ĐỦ
                        $imageUrl = null;
                        if ($detail->image) {
                            $imageUrl = $this->getImageUrl($detail->image);
                        } elseif ($detail->product) {
                            $imageUrl = $this->getProductImageUrl($detail->product);
                        }

                        $orderItems[] = [
                            'id' => $detail->id,
                            'product_id' => $detail->product_id,
                            'product_name' => $detail->product_name ?? 'Sản phẩm',
                            'quantity' => $detail->qty ?? 1,
                            'price' => $detail->price ?? 0,
                            'total' => $itemTotal,
                            'image' => $detail->image,
                            'image_url' => $imageUrl,
                            'variant' => $detail->variant
                        ];
                    }
                }

                return [
                    'id' => $order->id,
                    'user_id' => $order->user_id,
                    'name' => $order->name,
                    'email' => $order->email,
                    'phone' => $order->phone,
                    'address' => $order->address,
                    'note' => $order->note,
                    'status' => $order->status,
                    'amount' => $totalAmount,
                    'order_items' => $orderItems,
                    'created_at' => $order->created_at,
                    'updated_at' => $order->updated_at,
                    'user' => $order->user
                ];
            });

            return response()->json([
                'data' => $transformedOrders,
                'meta' => [
                    'current_page' => $orders->currentPage(),
                    'last_page'    => $orders->lastPage(),
                    'per_page'     => $orders->perPage(),
                    'total'        => $orders->total(),
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Order index error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi lấy danh sách đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ==================== TẠO ĐƠN HÀNG MỚI ====================
    public function store(Request $request)
    {
        DB::beginTransaction();
        try {
            // Validate dữ liệu đầu vào
            $request->validate([
                'customer_name' => 'required|string|max:255',
                'customer_email' => 'required|email',
                'customer_phone' => 'required|string|max:20',
                'customer_address' => 'required|string',
                'order_items' => 'required|array|min:1',
                'order_items.*.product_id' => 'required|integer',
                'order_items.*.product_name' => 'required|string',
                'order_items.*.product_price' => 'required|numeric|min:0',
                'order_items.*.quantity' => 'required|integer|min:1',
                'payment_method' => 'sometimes|string|in:cod,bank,momo',
            ]);

            $totalAmount = 0;
            foreach ($request->order_items as $item) {
                $totalAmount += $item['product_price'] * $item['quantity'];
            }

            // Tạo đơn hàng
            $order = Order::create([
                'user_id' => $request->user_id,
                'name' => $request->customer_name,
                'email' => $request->customer_email,
                'phone' => $request->customer_phone,
                'address' => $request->customer_address,
                'note' => $request->note,
                'status' => 1,
                'created_by' => Auth::id(),
                'payment_method' => $request->payment_method ?? 'cod',
                'payment_status' => $request->payment_method === 'cod' ? 'pending' : 'unpaid',
            ]);

            // Tạo order details
            foreach ($request->order_items as $item) {
                $amount = $item['product_price'] * $item['quantity'];

                // 🎯 LUÔN COPY ẢNH SANG ORDERDETAILS - BẮT BUỘC
                $savedImagePath = null;
                if (isset($item['image']) && !empty($item['image'])) {
                    Log::info('🎯 Processing image for order item:', [
                        'order_id' => $order->id,
                        'product_id' => $item['product_id'],
                        'original_image' => $item['image']
                    ]);

                    $savedImagePath = $this->copyImageToOrderDetails($item['image'], $order->id, $item['product_id']);

                    Log::info('🎯 Image copy result:', [
                        'saved_path' => $savedImagePath,
                        'success' => !is_null($savedImagePath)
                    ]);
                } else {
                    Log::warning('⚠️ No image data in order item', [
                        'order_id' => $order->id,
                        'product_id' => $item['product_id']
                    ]);
                }

                $orderDetail = OrderDetail::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'product_name' => $item['product_name'],
                    'price' => $item['product_price'],
                    'qty' => $item['quantity'],
                    'amount' => $amount,
                    'discount' => $item['discount'] ?? 0,
                    'variant' => $item['variant'] ?? null,
                    'image' => $savedImagePath,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // LƯU ATTRIBUTES
                if (isset($item['attributes_full']) && is_array($item['attributes_full'])) {
                    foreach ($item['attributes_full'] as $attribute) {
                        OrderDetailAttribute::create([
                            'orderdetail_id' => $orderDetail->id,
                            'product_attribute_id' => $attribute['product_attribute_id'] ?? null,
                            'attribute_id' => $attribute['attribute_id'],
                            'attribute_name' => $attribute['attribute_name'],
                            'attribute_value' => $attribute['value'],
                        ]);
                    }
                }

                Log::info('✅ Order detail created:', [
                    'order_detail_id' => $orderDetail->id,
                    'image_path' => $savedImagePath,
                    'has_image' => !is_null($savedImagePath)
                ]);
            }

            DB::commit();

            Log::info('🎉 Order created successfully', [
                'order_id' => $order->id,
                'customer' => $request->customer_name,
                'total_amount' => $totalAmount,
                'items_count' => count($request->order_items)
            ]);

            return response()->json([
                'message' => 'Tạo đơn hàng thành công',
                'order' => $order->load(['orderdetails.attributes']),
                'total_amount' => $totalAmount
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('❌ Order creation error: ' . $e->getMessage());
            Log::error('❌ Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Lỗi khi tạo đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    // ==================== CHI TIẾT ĐƠN HÀNG ====================
    public function show($id)
    {
        try {
            $order = Order::with([
                'details',
                'user',
                'details.product',
                'details.attributes'
            ])->find($id);

            if (!$order) {
                return response()->json([
                    'message' => 'Không tìm thấy đơn hàng'
                ], 404);
            }

            // TRANSFORM DATA VÀ THÊM URL ẢNH
            $transformedOrder = [
                'id' => $order->id,
                'user_id' => $order->user_id,
                'name' => $order->name,
                'email' => $order->email,
                'phone' => $order->phone,
                'address' => $order->address,
                'note' => $order->note,
                'status' => $order->status,
                'created_at' => $order->created_at,
                'updated_at' => $order->updated_at,
                'user' => $order->user,
                'details' => $order->details->map(function ($detail) {
                    // LẤY URL ẢNH ĐẦY ĐỦ
                    $imageUrl = null;
                    if ($detail->image) {
                        $imageUrl = $this->getImageUrl($detail->image);
                    } elseif ($detail->product) {
                        $imageUrl = $this->getProductImageUrl($detail->product);
                    }

                    return [
                        'id' => $detail->id,
                        'product_id' => $detail->product_id,
                        'product_name' => $detail->product_name,
                        'price' => $detail->price,
                        'qty' => $detail->qty,
                        'amount' => $detail->amount,
                        'discount' => $detail->discount,
                        'variant' => $detail->variant,
                        'image' => $detail->image,
                        'image_url' => $imageUrl,
                        'attributes' => $detail->attributes,
                        'product' => $detail->product
                    ];
                })
            ];

            return response()->json([
                'order' => $transformedOrder
            ], 200);
        } catch (\Exception $e) {
            Log::error('Order detail error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi lấy thông tin đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ==================== CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG ====================
    public function update(Request $request, $id)
    {
        try {
            $order = Order::findOrFail($id);

            $request->validate([
                'status' => 'required|integer|in:1,2,3,4',
            ]);

            $order->status = $request->status;
            $order->save();

            Log::info('Order status updated', [
                'order_id' => $order->id,
                'new_status' => $request->status
            ]);

            return response()->json([
                'message' => 'Cập nhật trạng thái thành công',
                'order'   => $order
            ]);
        } catch (\Exception $e) {
            Log::error('Order update error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi cập nhật đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ==================== XÓA ĐƠN HÀNG (SOFT DELETE) ====================
    public function destroy($id)
    {
        try {
            $order = Order::findOrFail($id);
            $order->delete();

            Log::info('Order soft deleted', ['order_id' => $order->id]);

            return response()->json([
                'message' => 'Xóa đơn hàng thành công',
            ]);
        } catch (\Exception $e) {
            Log::error('Order delete error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi xóa đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function cancel($id, Request $request)
    {
        DB::beginTransaction();
        try {
            $order = Order::findOrFail($id);

            // 🎯 CHỈ CHO PHÉP HỦY KHI ĐƠN HÀNG Ở TRẠNG THÁI CHỜ XÁC NHẬN
            if ($order->status != 1) {
                return response()->json([
                    'message' => 'Không thể hủy đơn hàng. Đơn hàng đã được xác nhận hoặc đang xử lý.',
                    'current_status' => $order->status
                ], 422);
            }

            // 🎯 CẬP NHẬT TRẠNG THÁI THÀNH ĐÃ HỦY (5)
            $order->update([
                'status' => 5,
                'cancel_reason' => $request->cancel_reason,
                'cancelled_at' => now(),
                'cancelled_by' => Auth::id()
            ]);

            // 🎯 GHI LOG HỦY ĐƠN HÀNG
            Log::info('🎯 Order cancelled by user', [
                'order_id' => $order->id,
                'user_id' => Auth::id(),
                'cancel_reason' => $request->cancel_reason,
                'cancelled_at' => now()
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Hủy đơn hàng thành công',
                'order' => $order->load(['orderdetails.attributes'])
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('❌ Order cancellation error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi hủy đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ==================== KHÔI PHỤC ĐƠN HÀNG ĐÃ XÓA ====================
    public function restore($id)
    {
        try {
            $order = Order::withTrashed()->findOrFail($id);
            $order->restore();

            Log::info('Order restored', ['order_id' => $order->id]);

            return response()->json([
                'message' => 'Khôi phục đơn hàng thành công',
                'order'   => $order
            ]);
        } catch (\Exception $e) {
            Log::error('Order restore error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi khôi phục đơn hàng',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ==================== XUẤT HÓA ĐƠN PDF ====================
    public function exportInvoice($id)
    {
        try {
            $order = Order::with(['details.product', 'user'])->findOrFail($id);

            $pdf = Pdf::loadView('invoices.order', compact('order'))
                ->setPaper('a4', 'portrait');

            $filename = 'invoice_order_' . $order->id . '.pdf';

            Log::info('Invoice exported', ['order_id' => $order->id]);

            return $pdf->download($filename);
        } catch (\Exception $e) {
            Log::error('Invoice export error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Lỗi khi xuất hóa đơn',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ==================== HÀM HỖ TRỢ ====================

    private function copyImageToOrderDetails($imageUrl, $orderId, $productId)
    {
        try {
            Log::info('🖼️ Starting image copy process:', [
                'order_id' => $orderId,
                'product_id' => $productId,
                'original_url' => $imageUrl
            ]);

            // Tạo thư mục trong storage
            $storagePath = 'uploads/orderdetails';

            // Tạo tên file mới
            $extension = pathinfo(parse_url($imageUrl, PHP_URL_PATH), PATHINFO_EXTENSION);
            if (empty($extension)) {
                $extension = 'jpg';
            }
            $filename = 'order_' . $orderId . '_product_' . $productId . '_' . time() . '.' . $extension;
            $destinationPath = $storagePath . '/' . $filename;

            // 🎯 XỬ LÝ URL STORAGE - TÌM FILE GỐC
            $sourceFilePath = $this->findSourceImagePath($imageUrl);

            if ($sourceFilePath && file_exists($sourceFilePath)) {
                // 🎯 COPY FILE TỪ NGUỒN VÀO STORAGE
                Log::info('📋 Copying file to storage:', [
                    'source' => $sourceFilePath,
                    'destination' => $destinationPath
                ]);

                // Đọc file và lưu vào storage
                $fileContent = file_get_contents($sourceFilePath);
                $stored = Storage::disk('public')->put($destinationPath, $fileContent);

                if ($stored) {
                    $fileSize = Storage::disk('public')->size($destinationPath);
                    Log::info('✅ File copied to storage successfully:', [
                        'path' => $destinationPath,
                        'file_size' => $fileSize
                    ]);
                    return $destinationPath; // Trả về đường dẫn trong storage
                } else {
                    Log::error('❌ Failed to copy file to storage');
                }
            }

            // 🎯 FALLBACK: TẢI TỪ URL VÀ LƯU VÀO STORAGE
            Log::info('🔄 Fallback: downloading image from URL to storage');
            return $this->downloadImageFromUrlToStorage($imageUrl, $orderId, $productId);
        } catch (\Exception $e) {
            Log::error('❌ Copy image to orderdetails error: ' . $e->getMessage());
            return null;
        }
    }

    // 🎯 HÀM TẢI ẢNH TỪ URL VÀ LƯU VÀO STORAGE (FALLBACK)
    private function downloadImageFromUrlToStorage($imageUrl, $orderId, $productId)
    {
        try {
            // Tạo thư mục trong storage
            $storagePath = 'uploads/orderdetails';

            // Tạo tên file
            $extension = pathinfo(parse_url($imageUrl, PHP_URL_PATH), PATHINFO_EXTENSION);
            if (empty($extension)) {
                $extension = 'jpg';
            }
            $filename = 'order_' . $orderId . '_product_' . $productId . '_' . time() . '.' . $extension;
            $destinationPath = $storagePath . '/' . $filename;

            // Tải ảnh
            $context = stream_context_create([
                'http' => [
                    'timeout' => 10,
                    'header' => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36\r\n"
                ],
                'ssl' => [
                    'verify_peer' => false,
                    'verify_peer_name' => false,
                ]
            ]);

            $imageContent = @file_get_contents($imageUrl, false, $context);

            if ($imageContent === false) {
                $error = error_get_last();
                Log::error('❌ Cannot download image from URL:', [
                    'url' => $imageUrl,
                    'error' => $error['message'] ?? 'Unknown error'
                ]);
                return null;
            }

            // Lưu ảnh vào storage
            $stored = Storage::disk('public')->put($destinationPath, $imageContent);

            if (!$stored) {
                Log::error('❌ Failed to save downloaded image to storage');
                return null;
            }

            $fileSize = Storage::disk('public')->size($destinationPath);
            Log::info('✅ Image downloaded and saved to storage:', [
                'path' => $destinationPath,
                'size' => $fileSize
            ]);

            return $destinationPath;
        } catch (\Exception $e) {
            Log::error('❌ Download image from URL error: ' . $e->getMessage());
            return null;
        }
    }

    // 🎯 HÀM LẤY URL ẢNH ĐẦY ĐỦ (SỬA LẠI)
    private function getImageUrl($imagePath)
    {
        if (!$imagePath) {
            return null;
        }

        // Nếu đã là URL đầy đủ
        if (strpos($imagePath, 'http') === 0) {
            return $imagePath;
        }

        // Nếu là đường dẫn trong storage, tạo URL đầy đủ
        // CÁCH 1: Sử dụng asset() với đường dẫn storage
        if (strpos($imagePath, 'uploads/') === 0) {
            return asset('storage/' . $imagePath);
        }

        // CÁCH 2: Hoặc nếu bạn muốn dùng Storage (nhưng cần đảm bảo disk tồn tại)
        try {
            if (Storage::disk('public')->exists($imagePath)) {
                return asset('storage/' . $imagePath);
            }
        } catch (\Exception $e) {
            Log::warning('Cannot get storage URL for: ' . $imagePath);
        }

        // Fallback: xử lý như đường dẫn thông thường
        return asset($imagePath);
    }

    // 🎯 HÀM TÌM ĐƯỜNG DẪN ẢNH GỐC (GIỮ NGUYÊN)
    private function findSourceImagePath($imageUrl)
    {
        try {
            $possiblePaths = [];

            // 🎯 XỬ LÝ URL STORAGE
            if (strpos($imageUrl, 'http://127.0.0.1:8000/storage/') === 0) {
                $path = parse_url($imageUrl, PHP_URL_PATH);

                // Method 1: storage symlink path
                $storagePath = str_replace('/storage/', '', $path);
                $possiblePaths[] = storage_path('app/public/' . $storagePath);

                // Method 2: public path (nếu có symlink)
                $possiblePaths[] = public_path('storage/' . $storagePath);

                // Method 3: direct uploads path
                $possiblePaths[] = public_path('uploads/' . $storagePath);
            }

            // 🎯 XỬ LÝ URL UPLOADS TRỰC TIẾP
            if (strpos($imageUrl, 'http://127.0.0.1:8000/uploads/') === 0) {
                $relativePath = str_replace('http://127.0.0.1:8000/', '', $imageUrl);
                $possiblePaths[] = public_path($relativePath);
            }

            // 🎯 THỬ TỪNG ĐƯỜNG DẪN
            foreach ($possiblePaths as $path) {
                Log::info('🔍 Checking source path:', ['path' => $path]);
                if (file_exists($path)) {
                    Log::info('✅ Found source file:', ['path' => $path]);
                    return $path;
                }
            }

            Log::warning('❌ No source file found for URL:', ['url' => $imageUrl]);
            return null;
        } catch (\Exception $e) {
            Log::error('❌ Find source image path error: ' . $e->getMessage());
            return null;
        }
    }

    // 🎯 HÀM LẤY URL ẢNH TỪ PRODUCT (CẬP NHẬT CHO STORAGE)
    private function getProductImageUrl($product)
    {
        if (!$product) {
            return null;
        }

        // Ưu tiên thumbnail
        if ($product->thumbnail) {
            if (strpos($product->thumbnail, 'http') === 0) {
                return $product->thumbnail;
            }

            // Nếu thumbnail là đường dẫn trong storage
            if (strpos($product->thumbnail, 'uploads/') === 0) {
                return asset('storage/' . $product->thumbnail);
            }

            return asset('uploads/products/' . $product->thumbnail);
        }

        // Fallback: images JSON
        if ($product->images) {
            $images = json_decode($product->images, true);
            if (is_array($images) && count($images) > 0 && isset($images[0]['image'])) {
                $firstImage = $images[0]['image'];
                if (strpos($firstImage, 'http') === 0) {
                    return $firstImage;
                }
                if (strpos($firstImage, 'uploads/') === 0) {
                    return asset('storage/' . $firstImage);
                }
                return asset('uploads/products/' . $firstImage);
            }
        }

        return asset('images/placeholder.png');
    }
}
