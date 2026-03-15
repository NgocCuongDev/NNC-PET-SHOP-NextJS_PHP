<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\BannerController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductStoreController;
use App\Http\Controllers\ProductSaleController;
use App\Http\Controllers\TopicController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\AttributeController;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;

// Public routes - không cần đăng nhập
Route::post('/login', [UserController::class, 'login'])->name('login');
Route::post('/register', [UserController::class, 'register'])->name('register');


// Category routes public - ĐƯA RA NGOÀI
Route::get('/categories', [CategoryController::class, 'getIndex']);
Route::get('/category/{slug}', [CategoryController::class, 'getBySlug']);
Route::put('/category/update/{slug}', [CategoryController::class, 'update']);

// Attribute routes public
Route::apiResource('attribute', AttributeController::class)->only(['index', 'show']);

// Order routes public
Route::apiResource('order', OrderController::class)->only(['index', 'show']);
// Route::get('don-hang/{id}', [OrderController::class, 'showId']);

// Product routes public
Route::get('product-new/{limit?}', [ProductController::class, 'product_new']);
Route::get('product-sale/{limit?}', [ProductController::class, 'product_sale']);
Route::get('product-category/{categoryId}/{limit?}', [ProductController::class, 'product_category']);
Route::get('product-all/{limit?}', [ProductController::class, 'product_all']);
Route::get('san-pham/{slug}', [ProductController::class, 'showBySlug']);
Route::apiResource('product', ProductController::class)->only(['index', 'show']);
Route::get('products-all-sp', [ProductController::class, 'product_all_sp']);
// Tìm kiếm sản phẩm
Route::get('product/search', [ProductController::class, 'search']);
Route::get('products/public-search', [ProductController::class, 'search']);

// Banner routes public
Route::get('/banners-slideshow', [BannerController::class, 'slideshowBanners']);

//contact routes public
Route::apiResource('contact', ContactController::class)->only(['index', 'store', 'show']);

// Post routes public
Route::get('/all-posts', [PostController::class, 'get_all_post']);
// Các route mới cho frontend
Route::get('/posts/all', [PostController::class, 'getAllPublishedPosts']); // Lấy tất cả bài đã publish
Route::get('/post/slug/{slug}', [PostController::class, 'showBySlug']); // Lấy bài viết theo slug
Route::get('/post/related', [PostController::class, 'getRelatedPosts']); // Lấy bài viết liên quan
Route::get('/pages', [PostController::class, 'getPages']); // Lấy danh sách pages
Route::post('/upload/image', [PostController::class, 'uploadImage']); // Upload ảnh riêng

Route::get('/topic-client', [TopicController::class, 'index_client']);

// Import excel routes public
Route::post('product-sales/import', [ProductSaleController::class, 'import']);
Route::post('/product-store/import', [ProductStoreController::class, 'import']);

//product sale routes public
Route::apiResource('product-sales', ProductSaleController::class)->only(['index', 'show']);
Route::get('/pro-sale', [ProductSaleController::class, 'saleIndex']);
//mennu
Route::get('/menus', [MenuController::class, 'publicMenus']);
Route::get('/menu/{id}', [MenuController::class, 'show']);
Route::apiResource('menu', MenuController::class)->only(['index', 'show']);

// Invoice route public
Route::get('/order/{id}/invoice', [OrderController::class, 'exportInvoice']);
Route::post('/order/{id}/cancel', [OrderController::class, 'cancel']);

Route::get('settings/active/list', [SettingController::class, 'getActiveSettings']);

// Protected routes - cần đăng nhập
Route::middleware('auth:sanctum')->group(function () {

    Route::put('update_client/{id}', [UserController::class, 'update_client']);
    Route::put('change-password', [UserController::class, 'changePassword']);

    // 🎯 ĐẶT ROUTE user/current TRƯỚC apiResources
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::post('logout', [UserController::class, 'logout']);
    Route::get('user/current', [UserController::class, 'getCurrentUser']);

    // 🎯 SỬA LẠI - TÁCH RIÊNG user ROUTES
    // Route::apiResource('user', UserController::class)->except(['store']);
    
    // Các route CRUD admin khác
    Route::apiResources([
        'banner' => BannerController::class,
        'contact' => ContactController::class,
        'menu' => MenuController::class,
        'product' => ProductController::class,
        'category' => CategoryController::class,
        'attribute' => AttributeController::class,
        'order' => OrderController::class,
        'product-store' => ProductStoreController::class,
        'product-sales' => ProductSaleController::class,
        'topic' => TopicController::class,
        'post' => PostController::class,
        'setting' => SettingController::class,
        'user' => UserController::class,
    ]);

});