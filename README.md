**🎬 PaoPhim - Movie Streaming Platform**
**PaoPhim** là một ứng dụng xem phim trực tuyến hiện đại được xây dựng với mục tiêu mang lại trải nghiệm người dùng mượt mà, tốc độ phản hồi nhanh và giao diện bắt mắt.

📍 **Demo:** paophim.app

✨ **Tính năng nổi bật**
🎥 **Xem phim đa nền tảng:** Hỗ trợ xem phim với trình phát video tối ưu, cho phép chọn nhiều server và tập phim khác nhau.

🎨 **Giao diện Hiện đại (Modern UI):** Sử dụng hệ màu Dark Mode với tông cam/vàng làm điểm nhấn, mang lại cảm giác điện ảnh.

📱 **Thiết kế Responsive:** Tương thích hoàn toàn với mọi thiết bị từ Desktop, Tablet đến Mobile nhờ Tailwind CSS.

⚡ **Hiệu ứng chuyển cảnh:** Tích hợp các hiệu ứng Fade In, Fade Left khi điều hướng và chuyển đổi giữa các phim.

🔍 **Tìm kiếm & Phân loại:** Hệ thống điều hướng thông minh với Navbar cố định, tự động thay đổi độ trong suốt khi cuộn trang.

⏳ **Tối ưu trải nghiệm chờ:** Sử dụng hiệu ứng Skeleton Loading (Pulse) trong quá trình tải dữ liệu từ API, giúp giao diện không bị giật lag.

🛠 **Công nghệ sử dụng**
Dự án được xây dựng dựa trên các công nghệ thực tiễn và phổ biến hiện nay:

**Frontend Framework:** React.js

**Styling:** Tailwind CSS (Utility-first CSS framework)

**Routing:** React Router Dom (Quản lý điều hướng trang)

**Icons & UI:** Kết hợp các thư viện icon hiện đại và các component tùy chỉnh.

**API Integration:** Fetch dữ liệu phim thời gian thực.

## Quản trị nội dung

- Luồng dữ liệu phim: **KKPhim (`https://phimapi.com`) → backend PaoPhim (lọc nội dung) → frontend PaoPhim**. `phimapi.com` là host API trong [tài liệu KKPhim](https://kkphim.com/tai-lieu-api/index), không phải API của PaoPhim. Ảnh và video vẫn được trình duyệt tải trực tiếp từ CDN hoặc máy chủ phát do KKPhim trả về.
- Cấu hình `VITE_PAOPHIM_API` là URL gốc của backend PaoPhim (không kèm `/api/v1`), sau đó build lại frontend. Backend cần kết nối MongoDB và truy cập được KKPhim; có thể cấu hình `KKPHIM_API_URL` ở backend nếu KKPhim thay đổi host (mặc định `https://phimapi.com`).
- Đăng nhập bằng tài khoản có `role: "admin"` trong MongoDB và mở `/admin` hoặc chọn **Quản trị nội dung** trong menu tài khoản. Nếu quyền vừa được cấp, đăng xuất và đăng nhập lại để cập nhật giao diện.
- Tìm phim để chặn hoặc bỏ chặn; chọn thể loại, quốc gia trong các danh sách. Cấu hình được lưu trong MongoDB và áp dụng cho API danh sách, tìm kiếm, chi tiết và xem phim. Các mục mặc định là `phim-18` và `viet-nam`; admin có thể bỏ chặn.
- Backend lọc trên từng trang do nguồn phim trả về, vì vậy trang có thể có ít phim hơn giới hạn và số trang vẫn là số của nguồn. Người dùng đang mở trang cần tải lại để thấy thay đổi mới. Dữ liệu đã lấy hoặc URL video bên thứ ba không thể thu hồi khỏi trình duyệt.
- Danh sách yêu thích được kiểm tra lại bằng dữ liệu KKPhim qua backend trước khi hiển thị; dữ liệu cũ vẫn được giữ để có thể hiện lại nếu phim được bỏ chặn. API yêu thích yêu cầu đăng nhập và chỉ cho phép truy cập danh sách của chính tài khoản đó. Khi KKPhim không khả dụng, nội dung chưa xác minh sẽ không được hiển thị.
- Kiểm thử backend không cần MongoDB: `node --test test/content-policy.test.js` trong `PaoPhimBackend/`.

📧 **Liên hệ**
Nếu bạn có bất kỳ câu hỏi nào về dự án, vui lòng liên hệ với mình qua:

**Website:** paophim.app

Dự án này được phát triển như một phần trong hành trình trở thành Web Developer của mình. Cảm ơn bạn đã ghé thăm!
