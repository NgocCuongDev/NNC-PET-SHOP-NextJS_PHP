<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    // Danh sách thành viên (có phân trang, lọc, tìm kiếm)
    public function index(Request $request)
    {
        $query = User::query();

        // Tìm kiếm theo tên, email, username, address
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%$search%")
                    ->orWhere('email', 'LIKE', "%$search%")
                    ->orWhere('username', 'LIKE', "%$search%")
                    ->orWhere('address', 'LIKE', "%$search%");
            });
        }

        // Lọc theo role
        if ($role = $request->input('role')) {
            $query->where('roles', $role);
        }

        // Lọc theo status
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $users = $query->orderBy('id', 'desc')->paginate(10);

        return response()->json($users);
    }

    // Thêm thành viên
    public function store(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:user,email',
            'phone'    => 'nullable|string|max:20',
            'username' => 'required|string|unique:user,username',
            'password' => 'required|string|min:6',
            'roles'    => 'required|in:admin,customer',
            'avatar'   => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'address'  => 'nullable|string|max:500',
        ]);

        $path = 'uploads/users/default.png';

        if ($request->hasFile('avatar')) {
            $path = $request->file('avatar')->store('uploads/users', 'public');
        }

        $user = User::create([
            'name'       => $request->name,
            'email'      => $request->email,
            'phone'      => $request->phone,
            'username'   => $request->username,
            'password'   => Hash::make($request->password),
            'roles'      => $request->roles,
            'avatar'     => $path,
            'address'    => $request->address,
            'status'     => 1,
            'created_by' => Auth::id() ?? 1,
        ]);

        return response()->json([
            'message' => 'Thêm thành viên thành công',
            'user' => $user,
        ]);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validationRules = [
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:user,email,' . $id,
            'phone'    => 'nullable|string|max:20',
            'username' => 'required|string|unique:user,username,' . $id,
            'roles'    => 'required|in:admin,customer',
            'address'  => 'nullable|string|max:500',
            'status'   => 'required|in:0,1',
        ];

        // Chỉ validate avatar nếu có file upload
        if ($request->hasFile('avatar')) {
            $validationRules['avatar'] = 'image|mimes:jpg,jpeg,png,webp|max:2048';
        }

        $request->validate($validationRules);

        $updateData = [
            'name'     => $request->name,
            'email'    => $request->email,
            'phone'    => $request->phone,
            'username' => $request->username,
            'roles'    => $request->roles,
            'address'  => $request->address ?? $user->address,
            'status'   => $request->status,
            'updated_by' => Auth::id() ?? 1,
        ];

        // Xử lý avatar upload nếu có file
        if ($request->hasFile('avatar')) {
            $path = $request->file('avatar')->store('uploads/users', 'public');
            $updateData['avatar'] = $path;
        }

        $user->update($updateData);

        // Nếu có password mới thì update
        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
            $user->save();
        }

        return response()->json([
            'message' => 'Cập nhật thành viên thành công',
            'user' => $user
        ]);
    }

   public function update_client(Request $request, $id)
{
    Log::info('=== UPDATE USER REQUEST START ===');
    Log::info('Update user request received', ['user_id' => $id]);
    
    // DEBUG: Kiểm tra tất cả input
    Log::info('All request data:', $request->all());
    Log::info('Request method:', ['method' => $request->method()]);
    Log::info('Content-Type:', ['content_type' => $request->header('Content-Type')]);

    $user = User::findOrFail($id);

    // DEBUG: Log từng trường một
    $fields = ['name', 'email', 'phone', 'username', 'roles', 'address', 'status'];
    foreach ($fields as $field) {
        Log::info("Field {$field}:", ['value' => $request->input($field), 'exists' => $request->has($field)]);
    }

    $validationRules = [
        'name'     => 'required|string|max:255',
        'email'    => 'required|email|unique:user,email,' . $id,
        'phone'    => 'nullable|string|max:20',
        'username' => 'required|string|unique:user,username,' . $id,
        'roles'    => 'required|in:admin,customer',
        'address'  => 'nullable|string|max:500',
        'status'   => 'required|in:0,1',
    ];

    if ($request->hasFile('avatar')) {
        $validationRules['avatar'] = 'image|mimes:jpg,jpeg,png,webp|max:2048';
        Log::info('Avatar file detected');
    } else {
        Log::info('No avatar file in request');
    }

    $validator = Validator::make($request->all(), $validationRules);

    if ($validator->fails()) {
        Log::error('Validation failed:', $validator->errors()->toArray());
        Log::error('Request payload for debugging:', $request->all());
        return response()->json([
            'success' => false,
            'message' => 'Validation failed',
            'errors' => $validator->errors(),
            'debug' => [ // Thêm debug info
                'received_data' => $request->all(),
                'missing_fields' => array_filter($fields, fn($field) => !$request->has($field))
            ]
        ], 422);
    }

    $updateData = [
        'name'     => $request->name,
        'email'    => $request->email,
        'phone'    => $request->phone,
        'username' => $request->username,
        'roles'    => $request->roles,
        'address'  => $request->address ?? $user->address,
        'status'   => $request->status,
        'updated_by' => Auth::id() ?? 1,
    ];

    // Xử lý avatar upload nếu có file
    if ($request->hasFile('avatar')) {
        $path = $request->file('avatar')->store('uploads/users', 'public');
        $updateData['avatar'] = $path;
        Log::info('Avatar uploaded:', ['path' => $path]);
    }

    $user->update($updateData);

    Log::info('User updated successfully:', ['user_id' => $user->id]);
    Log::info('=== UPDATE USER REQUEST END ===');

    return response()->json([
        'success' => true,
        'message' => 'Cập nhật thành viên thành công',
        'user' => $user
    ]);
}

    // Chi tiết thành viên
    public function show($id)
    {
        $user = User::findOrFail($id);
        return response()->json($user);
    }

    // Xóa thành viên
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'Xóa thành viên thành công']);
    }

    // Đăng nhập
    public function login(Request $request)
    {
        $request->validate([
            'identifier' => 'required|string',
            'password' => 'required|string',
        ]);

        // Tìm user theo email, username hoặc phone
        $user = User::where('email', $request->identifier)
            ->orWhere('username', $request->identifier)
            ->orWhere('phone', $request->identifier)
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Tài khoản không tồn tại.'
            ], 404);
        }

        if (!Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Mật khẩu không chính xác.'
            ], 401);
        }

        if ($user->status == 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tài khoản của bạn chưa được kích hoạt.'
            ], 403);
        }

        // Tạo token với Sanctum
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Đăng nhập thành công!',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'username' => $user->username,
                'phone' => $user->phone,
                'roles' => $user->roles,
                'avatar' => $user->avatar,
                'address' => $user->address,
            ]
        ]);
    }

    // Thêm vào UserController.php
    public function logout(Request $request)
    {
        try {
            // Xóa token hiện tại
            $request->user()->currentAccessToken()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Đăng xuất thành công!'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đăng xuất thất bại.'
            ], 500);
        }
    }

    public function getCurrentUser(Request $request)
    {
        try {
            $user = $request->user();

            Log::info('getCurrentUser called', [
                'user_id' => $user ? $user->id : null,
                'user_roles' => $user ? $user->roles : null,
                'token_exists' => $request->bearerToken() ? 'yes' : 'no'
            ]);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User không tồn tại'
                ], 401);
            }

            return response()->json([
                'success' => true,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'username' => $user->username,
                    'phone' => $user->phone,
                    'roles' => $user->roles,
                    'avatar' => $user->avatar,
                    'address' => $user->address,
                    'status' => $user->status,
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('getCurrentUser error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Không thể lấy thông tin user'
            ], 500);
        }
    }
    // Đăng ký thành viên mới
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:user,email',
            'phone' => 'required|string|max:20|unique:user,phone',
            'username' => 'required|string|unique:user,username',
            'password' => 'required|string|min:6',
        ]);

        try {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'username' => $request->username,
                'password' => Hash::make($request->password),
                'roles' => 'customer',
                'avatar' => 'uploads/users/default.png',
                'address' => '',
                'status' => 1,
                'created_by' => 1,
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Đăng ký thành công!',
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'username' => $user->username,
                    'phone' => $user->phone,
                    'roles' => $user->roles,
                    'avatar' => $user->avatar,
                    'address' => $user->address,
                ]
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đăng ký thất bại: ' . $e->getMessage()
            ], 500);
        }
    }
    public function changePassword(Request $request)
{
    try {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required',
            'new_password' => 'required|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Dữ liệu không hợp lệ',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Người dùng không tồn tại'
            ], 404);
        }

        // Kiểm tra mật khẩu hiện tại
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Mật khẩu hiện tại không đúng'
            ], 400);
        }

        // 🔥 CÁCH CHẮC CHẮN NHẤT: Dùng DB query trực tiếp
        $updated = DB::table('user')
            ->where('id', $user->id)
            ->update([
                'password' => Hash::make($request->new_password),
                'updated_at' => now()
            ]);

        if ($updated) {
            return response()->json([
                'success' => true,
                'message' => 'Đổi mật khẩu thành công!'
            ]);
        } else {
            return response()->json([
                'success' => false,
                'message' => 'Không thể cập nhật mật khẩu'
            ], 500);
        }

    } catch (\Exception $e) {
        Log::error('Change password error: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
        ], 500);
    }
}
}
