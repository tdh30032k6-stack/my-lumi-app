---
name: autonomous-task
description: Xử lý một development task từ đầu đến cuối
---
# Autonomous Task Workflow
## Phase 1: Phân tích
- Đọc task.
- Đọc CLAUDE.md.
- Tìm code liên quan.
- Xác định acceptance criteria.

## Phase 2: Lập kế hoạch
- Xác định file cần sửa.
- Xác định API liên quan.
- Xác định ảnh hưởng tới UI và database.

## Phase 3: Thực hiện
- Sửa code.
- Thêm validation.
- Thêm error handling.
- Thêm test nếu cần.

## Phase 4: Kiểm tra
Chạy:
1. lint
2. typecheck
3. test
4. build

## Phase 5: Review
Kiểm tra:
- Logic.
- Security.
- UI.
- Responsive.
- Breaking change.

## Phase 6: Báo cáo
Báo cáo:
14
- File đã sửa.
- Chức năng đã thêm.
- Kết quả test.
- Rủi ro còn lại.