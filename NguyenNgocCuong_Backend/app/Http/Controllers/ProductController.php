<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use App\Models\Product;
use App\Models\ProductStore;
use App\Models\ProductSale;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ProductController extends Controller
{
    public function product_new(Request $request)
    {
        $limit = ($request->limit) ? $request->limit : 100;
        $now = now();

        // Lấy ra tất cả sản phẩm có trong kho
        $productStore = ProductStore::query()
            ->select('product_id', DB::raw('SUM(qty) as total_qty'))
            ->groupBy('product_id');

        // Tìm tất các các khuyến mãi hợp lệ
        $productSale = ProductSale::query()
            ->select('product_id', 'price_sale')
            ->where('date_begin', '<=', $now)
            ->where('date_end',   '>',  $now);

        //Lấy thông tin sản phẩm
        $products = Product::query()
            ->joinSub($productStore, 'ps', function ($j) {
                $j->on('ps.product_id', '=', 'product.id')
                    ->where('ps.total_qty', '>', 0);
            })
            ->leftJoinSub($productSale, 'psale', function ($j) {
                $j->on('psale.product_id', '=', 'product.id');
            })
            ->with([ // THÊM EAGER LOADING CHO ATTRIBUTES
                'attributes.attribute'
            ])
            ->select('product.id', 'product.name', 'product.slug', 'product.thumbnail', 'product.price_buy', 'psale.price_sale')
            ->orderBy('product.created_at', 'desc')
            ->limit($limit)
            ->get();

        return response()->json($products);
    }
    public function product_sale(Request $request, $limit = 100)
    {
        $now = now(); // hiện tại theo timezone Laravel

        $products = Product::query()
            ->join('product_sale as psale', 'psale.product_id', '=', 'product.id')
            ->where('psale.date_begin', '<=', $now)
            ->where('psale.date_end', '>=', $now)
            ->with([ // THÊM EAGER LOADING CHO ATTRIBUTES
                'attributes.attribute'
            ])
            ->select(
                'product.id',
                'product.slug',
                'product.name',
                'product.category_id',
                'product.thumbnail',
                'product.price_buy',
                'psale.price_sale',
                'psale.date_begin',
                'psale.date_end'
            )
            ->orderBy('psale.date_begin', 'desc')
            ->limit($limit)
            ->get();

        return response()->json($products);
    }


    public function product_category($categoryId, $limit = 100)
    {
        // Khuyến mãi đang hoạt động
        $now = now();
        $productSale = DB::table('product_sale')
            ->select('product_id', 'price_sale')
            ->where('date_begin', '<=', $now)
            ->where('date_end', '>', $now)
            ->where('status', 1);
        $products = Product::query()
            ->leftJoinSub($productSale, 'psale', function ($join) {
                $join->on('psale.product_id', '=', 'product.id');
            })
            ->where('category_id', $categoryId)
            ->select('id', 'name', 'slug', 'thumbnail', 'price_buy', 'psale.price_sale')
            ->orderBy('created_at', 'desc')
            ->with([ // THÊM EAGER LOADING CHO ATTRIBUTES
                'attributes.attribute'
            ])
            ->limit($limit)
            ->get();

        return response()->json($products);
    }

    public function product_all($limit = 100)
    {
        // Tồn kho tổng và giá nhập mới nhất
        $productStore = DB::table('product_store')
            ->select(
                'product_id',
                DB::raw('SUM(qty) as total_qty'),
                DB::raw('MAX(price_root) as price_root')
            )
            ->groupBy('product_id');

        // Khuyến mãi đang hoạt động
        $now = now();
        $productSale = DB::table('product_sale')
            ->select('product_id', 'price_sale')
            ->where('date_begin', '<=', $now)
            ->where('date_end', '>', $now)
            ->where('status', 1);

        $products = Product::query()
            ->joinSub($productStore, 'pstore', function ($join) {
                $join->on('pstore.product_id', '=', 'product.id');
            })
            ->leftJoinSub($productSale, 'psale', function ($join) {
                $join->on('psale.product_id', '=', 'product.id');
            })
            ->with([ // THÊM EAGER LOADING CHO ATTRIBUTES
                'attributes.attribute'
            ])
            ->select(
                'product.id',
                'product.category_id', // THÊM DÒNG NÀY
                'product.category_id',
                'product.name',
                'product.slug',
                'product.thumbnail',
                'product.price_buy',
                'pstore.total_qty as qty',
                'pstore.price_root',
                'psale.price_sale'
            )
            ->orderBy('product.created_at', 'desc')
            ->limit($limit)
            ->get();

        return response()->json($products);
    }

    public function product_all_sp(Request $request)
    {
        $limit = $request->get('limit', 100);
        $page = $request->get('page', 1);

        // Validate parameters
        $limit = min(max(1, $limit), 100); // Giới hạn 1-100
        $page = max(1, $page);

        // Tồn kho tổng và giá nhập mới nhất
        $productStore = DB::table('product_store')
            ->select(
                'product_id',
                DB::raw('SUM(qty) as total_qty'),
                DB::raw('MAX(price_root) as price_root')
            )
            ->groupBy('product_id');

        // Khuyến mãi đang hoạt động
        $now = now();
        $productSale = DB::table('product_sale')
            ->select('product_id', 'price_sale')
            ->where('date_begin', '<=', $now)
            ->where('date_end', '>', $now)
            ->where('status', 1);

        $query = Product::query()
            ->joinSub($productStore, 'pstore', function ($join) {
                $join->on('pstore.product_id', '=', 'product.id');
            })
            ->leftJoinSub($productSale, 'psale', function ($join) {
                $join->on('psale.product_id', '=', 'product.id');
            })
            ->with([
                'attributes.attribute'
            ])
            ->select(
                'product.id',
                'product.category_id',
                'product.name',
                'product.slug',
                'product.thumbnail',
                'product.price_buy',
                'pstore.total_qty as qty',
                'pstore.price_root',
                'psale.price_sale'
            )
            ->orderBy('product.created_at', 'desc');

        // Đếm tổng số sản phẩm
        $total = $query->count();

        // Phân trang
        $offset = ($page - 1) * $limit;
        $products = $query->offset($offset)->limit($limit)->get();

        return response()->json([
            'products' => $products,
            'pagination' => [
                'current_page' => (int)$page,
                'per_page' => (int)$limit,
                'total' => $total,
                'total_pages' => ceil($total / $limit),
                'from' => $offset + 1,
                'to' => $offset + $products->count()
            ]
        ]);
    }

    // app/Http/Controllers/ProductController.php

    /**
     * Tìm kiếm sản phẩm
     */
    public function search(Request $request)
    {
        try {
            Log::info('🔍 Search request received', $request->all());

            $query = Product::query()
                ->with(['category', 'activeSale'])
                ->select(
                    'id',
                    'category_id',
                    'name',
                    'slug',
                    'thumbnail',
                    'price_buy',
                    'status',
                    'created_at'
                )
                ->where('status', 1);

            // 🔎 Tìm kiếm theo tên
            if ($search = $request->get('search')) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            }

            // 📂 Lọc theo danh mục
            if ($categoryId = $request->get('category_id')) {
                $query->where('category_id', $categoryId);
            }

            // 🔁 Sắp xếp
            $sort = $request->get('sort', 'newest');
            switch ($sort) {
                case 'price_asc':
                    $query->orderBy('price_buy', 'asc');
                    break;
                case 'price_desc':
                    $query->orderBy('price_buy', 'desc');
                    break;
                case 'name_asc':
                    $query->orderBy('name', 'asc');
                    break;
                case 'name_desc':
                    $query->orderBy('name', 'desc');
                    break;
                default:
                    $query->orderBy('created_at', 'desc');
            }

            // 📄 Phân trang
            $perPage = min($request->get('per_page', 12), 50);
            $page = $request->get('page', 1);

            $products = $query->paginate($perPage, ['*'], 'page', $page);

            // Format dữ liệu trả về
            $formattedProducts = $products->getCollection()->map(function ($product) {
                $imageUrl = $product->thumbnail ?
                    (str_starts_with($product->thumbnail, 'http') ?
                        $product->thumbnail :
                        url('storage/' . $product->thumbnail)
                    ) :
                    url('images/no-image.png');

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'thumbnail' => $imageUrl,
                    'price_buy' => (float) $product->price_buy,
                    'price_sale' => $product->activeSale ? (float) $product->activeSale->price_sale : null,
                    'category' => $product->category->name ?? 'Không có danh mục',
                    'category_name' => $product->category->name ?? 'Không có danh mục',
                    'has_sale' => !is_null($product->activeSale),
                    'original_price' => (float) $product->price_buy,
                ];
            });

            $response = [
                'success' => true,
                'data' => $formattedProducts,
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
                'from' => $products->firstItem(),
                'to' => $products->lastItem(),
                'has_more_pages' => $products->hasMorePages(),
            ];

            Log::info('✅ Search response', ['count' => count($formattedProducts), 'total' => $products->total()]);

            return response()->json($response);
        } catch (\Exception $e) {
            Log::error('❌ Search error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Lỗi tìm kiếm: ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    }
    // API: Chi tiết sản phẩm theo Slug kèm category + images + attributes
    public function showBySlug($slug)
    {
        $product = Product::with([
            'category',
            'images',
            'attributes.attribute',
            'activeSale' // Lấy sale hiện tại
        ])
            ->select(
                'id',
                'category_id',
                'name',
                'slug',
                'thumbnail',
                'content',
                'description',
                'price_buy',
                'status'
            )
            ->where('slug', $slug)
            ->first();

        if (!$product) {
            return response()->json([
                'status' => 404,
                'message' => 'Sản phẩm không tồn tại'
            ], 404);
        }

        // ✅ Tính giá cuối cùng (ưu tiên giá khuyến mãi)
        $finalPrice = $product->activeSale
            ? $product->activeSale->price_sale
            : $product->price_buy;

        // ✅ Lấy sản phẩm liên quan (cùng danh mục, khác ID hiện tại)
        $relatedProducts = Product::with('images')
            ->select('id', 'name', 'slug', 'thumbnail', 'price_buy', 'category_id')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('status', 1)
            ->limit(4)
            ->get();

        // ✅ Trả về JSON đầy đủ
        return response()->json([
            ...$product->toArray(),
            'final_price' => $finalPrice,
            'related' => $relatedProducts, // thêm vào đây
        ]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::query()
            ->select(
                'id',
                'category_id',
                'name',
                'slug',
                'thumbnail',
                'content',
                'description',
                'price_buy',
                'status',
                'created_at'
            );

        // 🔎 Tìm kiếm
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                    ->orWhere('slug', 'like', "%$search%");
            });
        }

        // 📂 Lọc theo danh mục
        if ($cat = $request->get('category_id')) {
            $query->where('category_id', $cat);
        }

        // 🟢 Lọc theo trạng thái
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // 🔁 Sắp xếp
        switch ($request->get('sort')) {
            case 'price_asc':
                $query->orderBy('price_buy', 'asc');
                break;
            case 'price_desc':
                $query->orderBy('price_buy', 'desc');
                break;
            default:
                $query->orderByDesc('created_at');
        }

        // 📄 Phân trang (ép kiểu về số)
        $limit = (int) $request->get('limit', 10);
        if ($limit <= 0) $limit = 10;

        $products = $query->paginate($limit);

        return response()->json($products);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(Request $request)
    {
        // ✅ Validate dữ liệu
        $request->validate([
            'category_id'             => 'required|integer|exists:category,id',
            'name'                    => 'required|string|max:255',
            'thumbnail'               => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'content'                 => 'required|string',
            'description'             => 'nullable|string',
            'price_buy'               => 'required|numeric|min:0',
            'status'                  => 'required|integer|in:0,1',
            'images.*'                => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'attribute'              => 'nullable|array',
            'attribute.*.attribute_id' => 'nullable|integer|exists:attribute,id',
            'attribute.*.name'       => 'nullable|string|max:255',
            'attribute.*.value'      => 'required|string|max:255',
        ]);

        DB::beginTransaction();

        try {
            // ✅ Upload thumbnail
            $thumbnailPath = null;
            if ($request->hasFile('thumbnail')) {
                $thumbnailPath = $request->file('thumbnail')->store('uploads/products', 'public');
            }

            // ✅ Tạo sản phẩm
            $product = Product::create([
                'category_id' => $request->category_id,
                'name'        => $request->name,
                'slug'        => Str::slug($request->name),
                'thumbnail'   => $thumbnailPath,
                'content'     => $request->content,
                'description' => $request->description,
                'price_buy'   => $request->price_buy,
                'status'      => $request->status,
                'created_by'  => Auth::id() ?? 1,
            ]);

            // ✅ Tạo product_store mặc định
            DB::table('product_store')->insert([
                'product_id' => $product->id,
                'qty'        => 0,
                'price_root' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // ✅ Lưu ảnh phụ
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $img) {
                    $path = $img->store('uploads/products', 'public');
                    DB::table('product_image')->insert([
                        'product_id' => $product->id,
                        'image'      => $path,
                        'alt'        => $request->image_alts[$index] ?? null,
                        'title'      => $request->image_titles[$index] ?? null,
                    ]);
                }
            }

            // ✅ Lưu thuộc tính sản phẩm
            if ($request->filled('attribute')) {
                foreach ($request->attribute as $attr) {
                    $attributeId = $attr['attribute_id'] ?? null;

                    // Nếu admin nhập attribute mới → tạo mới
                    if (!$attributeId && !empty($attr['name'])) {
                        $attributeId = DB::table('attribute')->insertGetId([
                            'name' => $attr['name'],
                        ]);
                    }

                    if ($attributeId) {
                        DB::table('product_attribute')->insert([
                            'product_id'   => $product->id,
                            'attribute_id' => $attributeId,
                            'value'        => $attr['value'],
                        ]);
                    }
                }
            }

            DB::commit();

            return response()->json([
                'message' => '✅ Thêm sản phẩm thành công',
                'data'    => $product,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => '❌ Có lỗi xảy ra khi thêm sản phẩm',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }



    /**
     * Display the specified resource.
     */
    // API: lấy chi tiết sản phẩm
    public function show($id)
    {
        $product = Product::with([
            'category',
            'images',
            'attributes.attribute',
            'stores',
            'activeSale'
        ])->where('id', $id)->first();

        if (!$product) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy sản phẩm'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'data' => $product
        ]);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        // 1. Validate dữ liệu
        $request->validate([
            'category_id' => 'required|integer|exists:category,id',
            'name'        => 'required|string|max:255',
            'thumbnail'   => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'content'     => 'required|string',
            'description' => 'nullable|string',
            'price_buy'   => 'required|numeric',
            'status'      => 'required|integer',
            'images.*'    => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'attribute'               => 'nullable|array',
            'attribute.*.attribute_id' => 'nullable|integer|exists:attribute,id',
            'attribute.*.value'       => 'nullable|string|max:255',
        ]);

        // 2. Lấy sản phẩm
        $product = Product::findOrFail($id);

        // 3. Xử lý thumbnail
        if ($request->hasFile('thumbnail')) {
            if ($product->thumbnail && Storage::disk('public')->exists($product->thumbnail)) {
                Storage::disk('public')->delete($product->thumbnail);
            }
            $product->thumbnail = $request->file('thumbnail')->store('uploads/products', 'public');
        }

        // 4. Update thông tin cơ bản
        $product->category_id = $request->category_id;
        $product->name        = $request->name;
        $product->slug        = Str::slug($request->name);
        $product->content     = $request->content;
        $product->description = $request->description;
        $product->price_buy   = $request->price_buy;
        $product->status      = $request->status;
        $product->updated_by  = Auth::id() ?? 1;
        $product->save();

        // 5. Xử lý ảnh phụ (gallery)
        if ($request->hasFile('images')) {
            // Xóa ảnh cũ
            foreach ($product->images as $img) {
                if ($img->image && Storage::disk('public')->exists($img->image)) {
                    Storage::disk('public')->delete($img->image);
                }
                $img->delete();
            }

            // Thêm ảnh mới
            foreach ($request->file('images') as $img) {
                $path = $img->store('uploads/products', 'public');
                DB::table('product_image')->insert([
                    'product_id' => $product->id,
                    'image'      => $path,
                ]);
            }
        }

        // 6. Xử lý attributes
        if ($request->filled('attribute') && is_array($request->attribute)) {
            $existingIds = [];

            foreach ($request->attribute as $attr) {
                if (!empty($attr['id'])) {
                    // ✅ Cập nhật nếu có id
                    DB::table('product_attribute')
                        ->where('id', $attr['id'])
                        ->update([
                            'attribute_id' => $attr['attribute_id'],
                            'value'        => $attr['value'],
                        ]);

                    $existingIds[] = $attr['id'];
                } else {
                    // ➕ Thêm mới nếu chưa có id
                    if (!empty($attr['attribute_id']) && !empty($attr['value'])) {
                        $newId = DB::table('product_attribute')->insertGetId([
                            'product_id'   => $product->id,
                            'attribute_id' => $attr['attribute_id'],
                            'value'        => $attr['value'],
                        ]);
                        $existingIds[] = $newId;
                    }
                }
            }

            // ❌ Xóa những cái không còn trong request
            DB::table('product_attribute')
                ->where('product_id', $product->id)
                ->whereNotIn('id', $existingIds)
                ->delete();
        }


        // 7. Trả về dữ liệu đầy đủ
        return response()->json([
            'message' => '✅ Product updated successfully',
            'data'    => $product->load('images', 'attributes.attribute'),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($slug)
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        DB::beginTransaction();
        try {
            // Xoá ảnh thumbnail lưu trong storage
            if ($product->thumbnail && Storage::disk('public')->exists($product->thumbnail)) {
                Storage::disk('public')->delete($product->thumbnail);
            }

            // Xoá ảnh chi tiết
            foreach ($product->images as $img) {
                if ($img->image && Storage::disk('public')->exists($img->image)) {
                    Storage::disk('public')->delete($img->image);
                }
                $img->delete();
            }

            // Xoá thuộc tính sản phẩm (bảng trung gian)
            DB::table('product_attribute')->where('product_id', $product->id)->delete();

            // Xoá tồn kho
            DB::table('product_store')->where('product_id', $product->id)->delete();

            // Xoá các chương trình khuyến mãi
            DB::table('product_sale')->where('product_id', $product->id)->delete();

            // Cuối cùng xoá sản phẩm
            $product->delete();

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Xóa sản phẩm thành công'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'status' => false,
                'message' => 'Có lỗi khi xóa sản phẩm',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
