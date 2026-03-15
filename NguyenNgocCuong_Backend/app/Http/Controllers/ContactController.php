<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Contact;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use App\Models\User;

class ContactController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            $query = Contact::query();

            // Tìm kiếm theo tên, email, nội dung, phone
            if ($request->has('search') && $request->search != '') {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('content', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            }

            // Lọc theo trạng thái
            if ($request->has('status') && $request->status !== '') {
                $query->where('status', $request->status);
            }

            // Phân trang
            $perPage = $request->get('per_page', 10);
            $contacts = $query->with(['replies', 'user'])
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $contacts->items(),
                'current_page' => $contacts->currentPage(),
                'last_page' => $contacts->lastPage(),
                'per_page' => $contacts->perPage(),
                'total' => $contacts->total(),
                'from' => $contacts->firstItem(),
                'to' => $contacts->lastItem(),
                'message' => 'Lấy danh sách liên hệ thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching contacts: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 🎯 VALIDATION chi tiết
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
            'content' => 'required|string',
            'user_id' => 'nullable|integer|exists:user,id'
        ], [
            'name.required' => 'Họ tên là bắt buộc',
            'email.required' => 'Email là bắt buộc',
            'email.email' => 'Email không đúng định dạng',
            'phone.required' => 'Số điện thoại là bắt buộc',
            'content.required' => 'Nội dung là bắt buộc'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Dữ liệu không hợp lệ',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // 🎯 DEBUG chi tiết
            Log::info('=== CONTACT FORM SUBMISSION ===');
            Log::info('Raw request data:', $request->all());
            Log::info('Auth check:', ['is_authenticated' => Auth::check()]);
            
            if (Auth::check()) {
                Log::info('Auth user:', [
                    'id' => Auth::id(),
                    'name' => Auth::user()->name,
                    'email' => Auth::user()->email
                ]);
            } else {
                Log::info('No authenticated user');
            }

            // 🎯 QUAN TRỌNG: Xác định user_id chính xác
            $userId = null;

            // Ưu tiên 1: User đã đăng nhập
            if (Auth::check()) {
                $userId = Auth::id();
                Log::info('🎯 Using authenticated user ID: ' . $userId);
            }
            // Ưu tiên 2: user_id từ request (nếu hợp lệ)
            else if ($request->has('user_id') && $request->user_id) {
                $userExists = User::where('id', $request->user_id)->exists();
                if ($userExists) {
                    $userId = $request->user_id;
                    Log::info('🎯 Using valid request user_id: ' . $userId);
                } else {
                    Log::warning('⚠️ Request user_id không tồn tại: ' . $request->user_id);
                }
            }

            // 🎯 TẠO DỮ LIỆU LIÊN HỆ - ĐẢM BẢO CÓ PHONE VÀ USER_ID
            $contactData = [
                'name' => trim($request->name),
                'email' => trim($request->email),
                'phone' => trim($request->phone), // ✅ LUÔN CÓ PHONE
                'content' => trim($request->content),
                'status' => 0, // Pending
                'reply_id' => 0, // Liên hệ gốc
                'user_id' => $userId, // ✅ CÓ THỂ NULL NHƯNG ĐÃ XỬ LÝ
                'created_by' => $userId // ✅ ĐỒNG BỘ VỚI USER_ID
            ];

            Log::info('🎯 Final contact data to save:', $contactData);

            $contact = Contact::create($contactData);

            Log::info('✅ Contact created successfully:', [
                'id' => $contact->id,
                'name' => $contact->name,
                'phone' => $contact->phone,
                'user_id' => $contact->user_id,
                'created_by' => $contact->created_by,
                'email' => $contact->email
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Liên hệ đã được gửi thành công!',
                'data' => $contact,
                'debug' => [
                    'auth_user_id' => Auth::id(),
                    'request_user_id' => $request->user_id,
                    'final_user_id' => $userId,
                    'phone_received' => $request->phone,
                    'email_received' => $request->email
                ]
            ], 201);
        } catch (\Exception $e) {
            Log::error('❌ Error creating contact: ' . $e->getMessage());
            Log::error('❌ Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống khi gửi liên hệ: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $contact = Contact::with(['replies', 'user'])
                ->where('id', $id)
                ->orWhere('reply_id', $id)
                ->get();

            $mainContact = $contact->where('id', $id)->first();
            
            if (!$mainContact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy liên hệ'
                ], 404);
            }

            $replies = $contact->where('reply_id', $id);

            $mainContact->replies = $replies;

            return response()->json([
                'success' => true,
                'data' => $mainContact,
                'message' => 'Lấy thông tin liên hệ thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching contact detail: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $contact = Contact::find($id);
            
            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy liên hệ'
                ], 404);
            }

            $validator = Validator::make($request->all(), [
                'content' => 'required|string',
            ], [
                'content.required' => 'Nội dung phản hồi là bắt buộc'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Tạo phản hồi cho liên hệ
            $replyData = [
                'name' => 'Admin',
                'email' => 'admin@system.com',
                'phone' => 'N/A',
                'content' => trim($request->content),
                'reply_id' => $contact->id, // Liên kết với liên hệ gốc
                'created_by' => Auth::id() ?? 1,
                'user_id' => Auth::id() ?? 1,
                'status' => 1 // replied
            ];

            $reply = Contact::create($replyData);

            // Cập nhật trạng thái liên hệ gốc
            $contact->update([
                'status' => 1, // replied
                'updated_at' => now(),
                'updated_by' => Auth::id() ?? 1
            ]);

            Log::info('✅ Contact reply created:', [
                'original_contact_id' => $contact->id,
                'reply_id' => $reply->id,
                'admin_id' => Auth::id()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Đã gửi phản hồi thành công',
                'data' => $reply
            ]);

        } catch (\Exception $e) {
            Log::error('Error replying to contact: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $contact = Contact::find($id);
            
            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy liên hệ'
                ], 404);
            }

            // Xóa cả các phản hồi liên quan (nếu có)
            Contact::where('reply_id', $id)->delete();
            $contact->delete();

            Log::info('✅ Contact deleted:', ['contact_id' => $id]);

            return response()->json([
                'success' => true,
                'message' => 'Đã xóa liên hệ thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('Error deleting contact: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cập nhật trạng thái liên hệ
     */
    public function updateStatus(Request $request, string $id)
    {
        try {
            $contact = Contact::find($id);
            
            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy liên hệ'
                ], 404);
            }

            $validator = Validator::make($request->all(), [
                'status' => 'required|integer|in:0,1,2,3'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Trạng thái không hợp lệ',
                    'errors' => $validator->errors()
                ], 422);
            }

            $contact->update([
                'status' => $request->status,
                'updated_at' => now(),
                'updated_by' => Auth::id()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Cập nhật trạng thái thành công',
                'data' => $contact
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating contact status: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy thống kê liên hệ
     */
    public function getStats()
    {
        try {
            $stats = [
                'total' => Contact::where('reply_id', 0)->count(),
                'pending' => Contact::where('reply_id', 0)->where('status', 0)->count(),
                'replied' => Contact::where('reply_id', 0)->where('status', 1)->count(),
                'resolved' => Contact::where('reply_id', 0)->where('status', 2)->count(),
                'spam' => Contact::where('reply_id', 0)->where('status', 3)->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats,
                'message' => 'Lấy thống kê thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching contact stats: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }
}