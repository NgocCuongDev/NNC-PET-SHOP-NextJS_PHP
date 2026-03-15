<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Hóa đơn #{{ $order->id }}</title>
  <style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 13px; color: #333; line-height: 1.5; }
    .brand { color: #4f46e5; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #4f46e5; padding-bottom: 12px; margin-bottom: 20px; }
    .logo { font-size: 22px; font-weight: bold; color: #4f46e5; }
    h2 { margin: 10px 0; color: #111; }
    h3 { color: #4f46e5; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { border: 1px solid #ddd; padding: 8px; }
    th { background: #eef2ff; color: #3730a3; }
    .text-right { text-align: right; }
    .total { margin-top: 20px; width: 45%; float: right; border: 2px solid #4f46e5; border-radius: 6px; }
    .total td { padding: 6px 10px; }
    .total tr:last-child { background: #4f46e5; color: #fff; font-weight: bold; font-size: 14px; }
    .footer { margin-top: 50px; display: flex; justify-content: space-between; }
    .signature { text-align: center; width: 40%; }
    .qr { text-align: center; width: 20%; }
    .qr img { width: 110px; height: 110px; border: 2px solid #4f46e5; border-radius: 8px; }
    .note { margin-top: 30px; text-align: center; font-style: italic; color: #555; }
  </style>
</head>
<body>
  <!-- HEADER -->
  <div class="header">
    <div>
      <div class="logo">🐾 PetStore</div>
      <p>123 Nguyễn Huệ, Q.1, TP.HCM</p>
      <p>Hotline: 0909 999 999</p>
    </div>
    <div style="text-align: right">
      <h2 class="brand">HÓA ĐƠN BÁN HÀNG</h2>
      <p><strong>Mã đơn:</strong> #{{ $order->id }}</p>
      <p><strong>Ngày:</strong> {{ $order->created_at->format('d/m/Y H:i') }}</p>
    </div>
  </div>

  <!-- THÔNG TIN KHÁCH HÀNG -->
  <h3>👤 Thông tin khách hàng</h3>
  <p><strong>Tên:</strong> {{ $order->name }}</p>
  <p><strong>Email:</strong> {{ $order->email }}</p>
  <p><strong>SĐT:</strong> {{ $order->phone }}</p>
  <p><strong>Địa chỉ:</strong> {{ $order->address }}</p>
  <p><strong>Ghi chú:</strong> {{ $order->note ?? "—" }}</p>

  <!-- CHI TIẾT ĐƠN HÀNG -->
  <h3>📦 Chi tiết sản phẩm</h3>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Sản phẩm</th>
        <th>Đơn giá</th>
        <th>Số lượng</th>
        <th>Giảm giá</th>
        <th>Thành tiền</th>
      </tr>
    </thead>
    <tbody>
      @php
        $subtotal = 0; $discount = 0;
      @endphp
      @foreach($order->details as $i => $d)
        @php
          $lineTotal = $d->price * $d->qty - $d->discount;
          $subtotal += $d->price * $d->qty;
          $discount += $d->discount;
        @endphp
        <tr>
          <td>{{ $i+1 }}</td>
          <td>{{ $d->product->name }}</td>
          <td class="text-right">{{ number_format($d->price, 0, ',', '.') }} ₫</td>
          <td class="text-right">{{ $d->qty }}</td>
          <td class="text-right text-red-600">-{{ number_format($d->discount, 0, ',', '.') }} ₫</td>
          <td class="text-right font-semibold">{{ number_format($lineTotal, 0, ',', '.') }} ₫</td>
        </tr>
      @endforeach
    </tbody>
  </table>

  <!-- TỔNG KẾT -->
  <table class="total">
    <tr>
      <td>Tạm tính:</td>
      <td class="text-right">{{ number_format($subtotal, 0, ',', '.') }} ₫</td>
    </tr>
    <tr>
      <td>Giảm giá:</td>
      <td class="text-right">-{{ number_format($discount, 0, ',', '.') }} ₫</td>
    </tr>
    <tr>
      <td>Tổng cộng:</td>
      <td class="text-right">{{ number_format($subtotal - $discount, 0, ',', '.') }} ₫</td>
    </tr>
  </table>
  <div style="clear: both"></div>

  <!-- QR CODE + KÝ TÊN -->
  <div class="footer">
    <div class="signature">
      <p><strong>Khách hàng</strong></p>
      <p>(Ký & ghi rõ họ tên)</p>
      <br><br><br>
      <p>______________________</p>
    </div>
    <div class="qr">
      <p><strong>Thanh toán QR</strong></p>
      <img src="{{ public_path('images/qr.jpg') }}" width="110" height="110" alt="QR">
    </div>
    <div class="signature">
      <p><strong>Đại diện công ty</strong></p>
      <p>(Ký & đóng dấu)</p>
      <br><br><br>
      <p>______________________</p>
    </div>
  </div>

  <p class="note">💜 Cảm ơn quý khách đã mua hàng tại <span class="brand">PetStore</span>!</p>
</body>
</html>
