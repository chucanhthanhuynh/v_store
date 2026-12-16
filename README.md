# V-Store — Đặc sản khô và hải sản tươi sống miền Tây

V-Store là website bán đặc sản miền Tây, gồm đồ khô đóng gói và hải sản tươi sống như cua, tôm,...

## 1. Mục tiêu
- Trưng bày, tìm kiếm và lọc sản phẩm.
- Hỗ trợ đồ khô bán theo gói và hải sản tươi tính giá theo trọng lượng.
- Có giỏ hàng, đặt hàng và trang quản trị cơ bản.
- Dùng chatbot Gemini tư vấn dựa trên giá, kho và chính sách thật của cửa hàng ở giai đoạn sau.

## 2. Phạm vi chức năng dự kiến

| Giai đoạn | Nội dung |
|---|---|
| Bước 1 | Trang chủ, danh sách và chi tiết sản phẩm bằng dữ liệu mẫu |
| Bước 2 | Tìm kiếm, lọc, chọn số gói/trọng lượng và giỏ hàng |
| Bước 3 | PostgreSQL, tài khoản, đặt hàng và quản lý tồn kho |
| Bước 4 | Trang quản trị sản phẩm, đơn hàng và chính sách |
| Bước 5 | Chatbot Gemini và triển khai website |

### Danh sách giao diện dự kiến

Danh sách dưới đây là phạm vi giao diện ban đầu. Các trang ngoài trang chủ mới là kế hoạch; chưa khẳng định đã được triển khai.

#### Trang công khai

| Giao diện | Đường dẫn | Nội dung chính |
|---|---|---|
| Trang chủ | `/` | Giới thiệu V-Store, nhóm hàng nổi bật, sản phẩm bán chạy và liên kết mua sắm |
| Giới thiệu | `/about` | Câu chuyện cửa hàng và nguồn gốc đặc sản miền Tây |
| Chính sách giao hàng | `/policies/shipping` | Phí, khu vực và thời gian giao hàng |
| Chính sách đổi trả | `/policies/returns` | Điều kiện đổi trả và xử lý vấn đề chất lượng |
| Liên hệ | `/contact` | Thông tin và cách liên hệ cửa hàng |

#### Tài khoản

| Giao diện | Đường dẫn | Nội dung chính |
|---|---|---|
| Đăng ký | `/register` | Tạo tài khoản khách hàng |
| Đăng nhập | `/login` | Đăng nhập tài khoản |
| Thông tin tài khoản | `/account` | Xem và cập nhật thông tin cá nhân |
| Lịch sử đơn hàng | `/account/orders` | Xem đơn đã đặt và trạng thái xử lý |
| Chi tiết đơn hàng | `/account/orders/[id]` | Xem sản phẩm, trọng lượng/số gói và tổng tiền |

#### Sản phẩm và mua hàng

| Giao diện | Đường dẫn | Nội dung chính |
|---|---|---|
| Danh sách sản phẩm | `/products` | Xem, tìm kiếm, lọc và sắp xếp sản phẩm khô/tươi |
| Chi tiết sản phẩm | `/products/[id]` | Xem mô tả, xuất xứ, giá và tồn kho; chọn số gói hoặc trọng lượng |
| Giỏ hàng | `/cart` | Xem món đã chọn, sửa số gói/trọng lượng và tạm tính |
| Đặt hàng | `/checkout` | Nhập thông tin nhận hàng và xác nhận đơn |

#### Quản trị

| Giao diện | Đường dẫn | Nội dung chính |
|---|---|---|
| Tổng quan quản trị | `/admin` | Thống kê đơn hàng, doanh thu và cảnh báo tồn kho |
| Danh sách sản phẩm | `/admin/products` | Tìm và quản lý sản phẩm |
| Thêm sản phẩm | `/admin/products/new` | Tạo sản phẩm, chọn cách bán theo gói hoặc cân |
| Chỉnh sửa sản phẩm | `/admin/products/[id]` | Cập nhật thông tin, giá và tồn kho |
| Danh mục | `/admin/categories` | Quản lý nhóm sản phẩm |
| Đơn hàng | `/admin/orders` | Xem đơn và cập nhật trạng thái xử lý |
| Tồn kho | `/admin/inventory` | Theo dõi số gói hoặc trọng lượng còn lại |
| Khách hàng | `/admin/customers` | Xem danh sách và thông tin khách hàng |
| Chính sách | `/admin/policies` | Cập nhật nội dung chính sách cửa hàng |

#### Chatbox

| Giao diện | Vị trí | Nội dung chính |
|---|---|---|
| Chatbox tư vấn | Nút nổi trên các trang công khai | Mở/đóng khung chat, gửi câu hỏi, xem trả lời, gợi ý sản phẩm và liên kết đến trang sản phẩm |

## 3. Công nghệ

| Phần | Công nghệ | Khi nào dùng |
|---|---|---|
| Website | Next.js App Router, React, JavaScript | Bắt đầu từ bước 1 |
| Giao diện | CSS thường | Bắt đầu từ bước 1; chưa cần Tailwind |
| Database | PostgreSQL | Khi bắt đầu lưu dữ liệu thật |
| Chạy database cục bộ | Docker Desktop + Docker Compose | Cùng lúc bắt đầu làm database |
| Kết nối database | `pg` (node-postgres) và SQL | Truy vấn PostgreSQL từ Express backend |
| Chatbot | Gemini API | Bước 5 |
| Quản lý mã nguồn | Git và GitHub | Trong suốt quá trình |
| Triển khai | Vercel | Khi website sẵn sàng đưa lên mạng |

## 4. Quy tắc dữ liệu cửa hàng

- Đồ khô lưu giá theo gói và số gói tồn kho.
- Hải sản tươi lưu trọng lượng bằng gram; server tính giá từ trọng lượng và đơn giá.
- Khi tạo đơn, server phải kiểm tra lại tồn kho và cập nhật đơn cùng kho trong transaction.
- Đơn hàng cần lưu lại tên, đơn vị, trọng lượng/số gói và giá tại thời điểm mua.
- Chatbot không được tự đoán giá, tồn kho hoặc chính sách. Các thông tin này phải được lấy qua API phía máy chủ.

## 5. Cấu trúc thư mục

Frontend và backend là hai ứng dụng riêng. Frontend dùng Next.js; backend dùng Express và PostgreSQL. Các thư mục tính năng chưa triển khai sẽ được tạo khi bắt đầu làm tính năng đó.

```text
v_store/
├── backend/
│   ├── config/db.js
│   ├── database/migrations/vstore.sql
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── app/
│   │   ├── login/page.js
│   │   ├── register/page.js
│   │   ├── globals.css
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── page.css
│   ├── components/sidebar.js
│   ├── public/
│   ├── package.json
│   └── package-lock.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

Hiện tại frontend đã có trang chủ, đăng nhập, đăng ký và sidebar dùng chung. Các giao diện sản phẩm, giỏ hàng, tài khoản và quản trị trong danh sách phía trên là kế hoạch phát triển tiếp theo.
## 6. Cài đặt và chạy website

### Yêu cầu

- Node.js LTS (Next.js hiện yêu cầu Node.js tối thiểu 20.9).
- Docker Desktop đang chạy để dùng PostgreSQL.

### Cấu hình bí mật phiên đăng nhập

Backend dùng `backend/.env`. Giữ biến `DATABASE_URL` đang có và thêm một khóa riêng tư ít nhất 32 ký tự:

```env
AUTH_TOKEN_SECRET=thay-bang-chuoi-bi-mat-dai-va-ngau-nhien
```

Không chia sẻ hoặc commit file `.env`. Có thể tham khảo tên biến trong `backend/.env.example`.

### Chạy backend và frontend

Mở hai cửa sổ PowerShell tại thư mục gốc dự án. Ở cửa sổ thứ nhất:

```powershell
cd backend
npm run dev
```

Ở cửa sổ thứ hai:

```powershell
cd frontend
npm run dev
```

Mở `http://localhost:3000`. API gồm `/api/health`, `/api/products` và các API xác thực ở `/api/auth`. Để dừng server, nhấn `Ctrl+C` trong cửa sổ tương ứng.
## 7. PostgreSQL và đăng nhập/đăng ký

Dự án dùng PostgreSQL trong Docker Compose, ánh xạ cổng `5434` trên máy tính sang cổng `5432` trong container. `backend/.env` cần có `DATABASE_URL=postgresql://vstore:vstore@localhost:5434/vstore`. Bảng người dùng và vai trò được định nghĩa trong `backend/database/migrations/vstore.sql`; đảm bảo đã chạy file SQL này trên database trước khi đăng ký tài khoản.

API xác thực:

| Phương thức | Đường dẫn | Tác dụng |
|---|---|---|
| `POST` | `/api/auth/register` | Tạo khách hàng mới và lưu mật khẩu dạng hash |
| `POST` | `/api/auth/login` | Kiểm tra thông tin và đặt cookie phiên đăng nhập |
| `GET` | `/api/auth/me` | Lấy người dùng của phiên hiện tại |
| `POST` | `/api/auth/logout` | Xóa cookie phiên đăng nhập |

Trang quản lý sản phẩm tại `/admin/products` chỉ dành cho tài khoản `ADMIN`. Sau khi đăng ký tài khoản quản trị, chạy lệnh sau để cấp quyền (đổi email thành email tài khoản của bạn):

```powershell
docker compose exec db psql -U vstore -d vstore
```

Trong giao diện `psql`, nhập:

```sql
INSERT INTO "Roles" ("name", "description")
VALUES ('ADMIN', 'Quản trị hệ thống')
ON CONFLICT ("name") DO NOTHING;

UPDATE "Users"
SET "role_id" = (SELECT "id" FROM "Roles" WHERE "name" = 'ADMIN')
WHERE "email" = 'email-cua-ban@example.com';
```

Đăng xuất/đăng nhập lại để phiên mới nhận quyền quản trị. Các trang `/admin/products` và `/admin/categories` chỉ dành cho tài khoản `ADMIN`.

API danh mục (yêu cầu quyền `ADMIN`):

| Phương thức | Đường dẫn | Tác dụng |
|---|---|---|
| `GET` | `/api/categories` | Xem danh mục và số sản phẩm thuộc danh mục |
| `POST` | `/api/categories` | Tạo danh mục |
| `PUT` | `/api/categories/:id` | Sửa tên hoặc nhóm danh mục |
| `DELETE` | `/api/categories/:id` | Xóa danh mục chưa có sản phẩm |

Nếu danh mục đang được sản phẩm sử dụng, API từ chối xóa để tránh làm hỏng dữ liệu. Trang quản lý sản phẩm cũng có biểu mẫu thêm danh mục nhanh.
## 8. Thêm Gemini ở giai đoạn sau

Khi API sản phẩm và chính sách đã hoạt động, thêm `GEMINI_API_KEY` vào `backend/.env`:

```env
GEMINI_API_KEY="your-gemini-api-key"
```

Chỉ gọi Gemini từ API phía máy chủ. Không đưa khóa vào mã giao diện hoặc biến môi trường bắt đầu bằng `NEXT_PUBLIC_`. Chatbot phải lấy giá và tồn kho từ ứng dụng, không tự suy đoán.

## 9. Nguyên tắc giao diện và bảo mật

### Bảng màu giao diện

| Khu vực | Màu nền | Màu chữ/viền | Ghi chú |
|---|---|---|---|
| Nền toàn website | Trắng `#FFFFFF` | Chữ mặc định đen `#000000` | Áp dụng cả khi thiết bị bật chế độ tối |
| Sidebar | Trắng `#FFFFFF` | Chữ đen `#000000`, viền xám `#E5E7EB` | Mục đang chọn dùng nền đen, chữ và icon trắng |
| Nút hành động | Đen `#000000` | Chữ/icon trắng `#FFFFFF` | Dùng cho đăng nhập, lọc, thêm và xóa |
| Khu vực phụ/hover | Xám rất nhạt `#F5F5F5` | Chữ đen | Dùng để nhận biết hover mà vẫn giữ nền sáng |
| Hình minh họa sản phẩm | Be `#F1EAD9`, san hô nhạt `#F2E6D9`, hồng nhạt `#F1E4DF`, xanh lá nhạt `#E8ECDF` | Chữ tối | Phân biệt nền từng thẻ sản phẩm |
| Khung đăng nhập/đăng ký | Trắng `#FFFFFF` | Viền xám nhạt `#E9EEEA` | Nút gửi theo màu đen/trắng chung |

Màu nền và chữ của sidebar được khai báo thành CSS variables ở đầu `frontend/app/globals.css` để có thể chỉnh tập trung.

- Dùng tiếng Việt có dấu; hiển thị rõ đơn vị gói, gram và kg.
- Thiết kế dùng được trên điện thoại, tablet và máy tính.
- Kiểm tra dữ liệu đầu vào và tính lại giá ở server khi tạo đơn.
- Kiểm tra quyền admin ở phía máy chủ; không lưu mật khẩu người dùng dạng rõ.
- Không gửi dữ liệu cá nhân hoặc thông tin thanh toán nhạy cảm vào Gemini.
- Thông tin đổi trả, giao hàng và bảo quản chatbot trả lời phải do cửa hàng quản lý.

## 10. Tài liệu tham khảo

- [Hướng dẫn cài Next.js](https://nextjs.org/docs/app/getting-started/installation)
- [Docker Compose](https://docs.docker.com/compose/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [node-postgres (`pg`)](https://node-postgres.com/)

Giấy phép, tác giả và thông tin liên hệ sẽ được bổ sung sau.
