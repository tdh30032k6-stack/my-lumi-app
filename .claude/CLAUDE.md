# Lumi App Project Instructions

## Project Architecture
- Mobile app sử dụng React Native Expo.
- Web sử dụng Next.js.
- Backend sử dụng Node.js, database sử dụng PostgreSQL.
- Client TUYỆT ĐỐI không truy cập database trực tiếp; mọi dữ liệu phải đi qua Backend API.
- Toàn bộ Business logic phải được xử lý tại Backend.

## Coding Rules
- Sử dụng TypeScript strict, hạn chế tối đa việc sử dụng `any`.
- Không viết component quá lớn; không đặt business logic trực tiếp trong UI.
- API response bắt buộc phải được validate[cite: 1].
- Mọi màn hình UI phải xử lý đủ 3 trạng thái: loading, empty, và error state[cite: 1].
- Tuyệt đối không commit secret hoặc tự ý sửa file `.env` khi chưa được yêu cầu[cite: 1].

## Workflow (Quy trình bắt buộc)
1. Đọc yêu cầu từ user.
2. Đọc code liên quan trong project[cite: 1].
3. Lập kế hoạch thực hiện chi tiết[cite: 1].
4. Thực hiện thay đổi code[cite: 1].
5. Chạy lệnh kiểm tra lint (`npm run lint`)[cite: 1].
6. Chạy lệnh kiểm tra type (`npm run typecheck`)[cite: 1].
7. Chạy test (`npm test`)[cite: 1].
8. Chạy build hệ thống[cite: 1].
9. Sửa lỗi ngay lập tức nếu bất kỳ bước kiểm tra nào thất bại[cite: 1].
10. Báo cáo kết quả cụ thể các file đã tác động[cite: 1].

## Idea Validation Phase (Giai đoạn kiểm tra ý tưởng)
- Trước khi thực hiện bất kỳ Task code nào, các yêu cầu tính năng phải được thông qua chuỗi thẩm định:
  1. idea-generator: Đề xuất giải pháp cho bài toán livestream.
  2. idea-clarifier: Làm rõ cấu trúc trường dữ liệu và thiết kế CRUD.
  3. feasibility-checker: Chấm điểm khả thi dựa trên kiến trúc Next.js và PostgreSQL hiện tại.

## Git Rules
- Không push trực tiếp vào branch `main`[cite: 1].
- Mỗi task phải tạo và làm việc trên một branch riêng[cite: 1].
- Không tự ý merge Pull Request[cite: 1].