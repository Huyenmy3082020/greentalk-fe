Đây là một biểu đồ Highcharts StockChart tùy biến cao, hỗ trợ đa trục (Multi-axis) để hiển thị tối đa 8 điểm đo (sensor/tag) cùng một lúc.

1. Cơ chế phân chia Trục Y (Trái / Phải)

Hệ thống cố định logic chia trục dựa trên thứ tự của điểm đo được chọn (từ 1 đến 8).

- Logic:
  - Điểm 1 - 4: Trục Y nằm bên TRÁI (opposite: false).
  - Điểm 5 - 8: Trục Y nằm bên PHẢI (opposite: true).

Tại sao làm vậy?
Để tối ưu không gian hiển thị. Nếu hiển thị cả 8 trục về một phía, biểu đồ sẽ bị ép quá hẹp. Việc chia đôi giúp cân bằng giao diện.

Đoạn code xử lý (`setAxisY`):

1 // File: trend.js - function setAxisY()
2 for ( var i = 0; i < max_series_count; i++) {
3 var yAxis_opposite = false;
4 if (4 <= i) { // Nếu index >= 4 (tức là điểm thứ 5 trở đi)
5 yAxis_opposite = true; // Đặt sang phải
6 }
7 // ... config trục ...
8 opposite : yAxis_opposite,
9 }

2. Xử lý "Offset" (Khoảng cách giữa các trục)

Vì một bên (Trái hoặc Phải) có thể chứa tới 4 trục Y, nếu để mặc định chúng sẽ đè lên nhau. Hệ thống sử dụng thuật toán tính toán offset để đẩy các trục ra xa nhau.

- Biến: yAxis_offset_redraw (Mảng chứa vị trí pixel của từng trục).
- Logic (`adjustYOffset`):
  - Trục đầu tiên (ví dụ điểm 1 bên trái, điểm 5 bên phải): Cách mép đồ thị 50px.
  - Trục tiếp theo: Cộng thêm 50px nữa (100px, 150px...).
  - Nếu người dùng ẩn một điểm (click vào chú thích/legend), các trục còn lại sẽ tự động dồn lại để lấp khoảng trống.

3. Logic hiển thị dữ liệu và Đơn vị (Unit Grouping)

Đây là phần phức tạp nhất. Hệ thống có 2 chế độ hiển thị trục Y, được điều khiển bởi dropdown #yGroup:

Chế độ A: "Point Mode" (Mỗi điểm một trục riêng)

- Mặc định: trendYGroup = 0.
- Hoạt động: Mỗi đường dữ liệu (Series) sẽ có một trục Y riêng biệt, bất kể đơn vị là gì.
- Ví dụ:
  - Điểm 1 (Nhiệt độ): 25°C -> Trục Y1 (Trái) hiển thị thang 0-100.
  - Điểm 2 (Nhiệt độ): 26°C -> Trục Y2 (Trái) hiển thị thang 0-100 (riêng biệt với Y1).
- Code: yAxisPattern ánh xạ 1-1 (Series 0 dùng Axis 0, Series 1 dùng Axis 1).

Chế độ B: "Unit Mode" (Gộp theo đơn vị)

- Kích hoạt: Khi chọn "Unit" (trendYGroup = 1).
- Hoạt động: Hệ thống quét qua đơn vị (dynamic_series_unit) của các điểm. Các điểm có cùng đơn vị sẽ dùng chung một trục Y.
- Logic (`analyzeNewData`):
  1.  Duyệt qua danh sách các điểm.
  2.  So sánh đơn vị của điểm hiện tại với các điểm trước đó.
  3.  Nếu trùng đơn vị: Gán yAxisUnitPattern trỏ về cùng một trục.
  4.  Nếu khác đơn vị: Tạo trục mới.
- Ví dụ:
  - Điểm 1 (kW), Điểm 2 (kW), Điểm 3 (V).
  - -> Điểm 1 và 2 sẽ vẽ chung trên Trục Y1 (thang đo kW).
  - -> Điểm 3 sẽ vẽ trên Trục Y2 (thang đo V).
- Lưu ý: Dù gộp trục, vị trí Trái/Phải vẫn ưu tiên theo trục gốc của điểm đầu tiên trong nhóm đó.

4. Chi tiết dữ liệu hiển thị trên Trục

Trục Y (\_yAxis) được cấu hình hiển thị các thông tin sau:

1.  Tiêu đề trục (Title): Hiển thị đơn vị đo (ví dụ: (kW), (°C)).
    - Trong code setAxisY: text: unit.
    - Hệ thống có logic để tránh hiển thị trùng lặp đơn vị nếu đang ở chế độ gộp nhóm.
2.  Màu sắc (Color): Màu của chữ số và vạch kẻ trên trục Y sẽ trùng với màu của đường dữ liệu tương ứng (dynamic_series_color). Điều này giúp người dùng biết trục nào thuộc về đường nào.
3.  Thang đo (Scale):
    - Auto: Tự động co giãn theo giá trị max/min của dữ liệu đang hiển thị trong khung nhìn.
    - Manual: Người dùng nhập cố định Max/Min (qua hàm changeScale).

4.  Tóm tắt luồng dữ liệu (Data Flow) vào Biểu đồ

5.  Server trả về:
    - lstPoint: Dữ liệu giá trị (Mảng các cặp [thời gian, giá trị]).
    - lstPointUnit: Mảng đơn vị (ví dụ ["kW", "kW", "A", "V"]).
    - lstPointColor: Mảng màu sắc.

6.  Hàm `makeSeries(i, _data)`:
    - Tạo đối tượng Series của Highcharts.
    - Gán yAxis: yAxisArray[i] (Quyết định xem series này vẽ theo thang đo của trục nào).

7.  Hàm `setAxisY()`:
    - Tạo đối tượng Axis.
    - Quyết định opposite (Trái/Phải).
    - Quyết định offset (Vị trí xa gần).
    - Gán màu và đơn vị.

Hình dung trực quan

Giả sử bạn chọn 5 điểm:

1.  Point A (kW) -> Trục 1 (Trái), màu Đỏ, cách lề 0px.
2.  Point B (kW) -> Trục 2 (Trái), màu Xanh, cách lề 50px.
3.  Point C (°C) -> Trục 3 (Trái), màu Vàng, cách lề 100px.
4.  Point D (V) -> Trục 4 (Trái), màu Tím, cách lề 150px.
5.  Point E (A) -> Trục 5 (PHẢI), màu Cam, cách lề 0px.

Nếu chuyển sang chế độ "Unit Group":

- Point A và Point B sẽ cùng dùng Trục 1.
- Trục 2 sẽ biến mất (hoặc ẩn đi).
- Các trục sau sẽ tự động dồn lại (adjustYOffset).
