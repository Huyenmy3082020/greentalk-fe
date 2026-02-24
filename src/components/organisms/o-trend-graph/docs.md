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
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d0f4ba1 (feat(api): intergartion api trend graph)

******************\*\*\*\*******************\_\_\_\_******************\*\*\*\******************* Logic xử lý "Chart settings bar" **************\*\***************\_\_**************\*\***************

Phần cấu hình "Thủ công" (Manual) và "Tự động" (Auto) mà bạn nhắc đến chính là tính năng Scaling trục Y (Co giãn tỷ lệ vạch chia Y) của biểu đồ.

Tính năng này tuân thủ theo logic điều khiển của người dùng kết hợp với khả năng tính toán nội tại của thư viện vẽ biểu đồ (Highcharts/Highstock). Dưới đây là phân tích chi tiết cách hệ thống xử lý:

1. Ý nghĩa của "Tự động" (Auto) và "Thủ công" (Manual)

- Tự động (Auto): Hệ thống sẽ phân tích các điểm dữ liệu (data points) đang hiển thị trên màn hình. Giá trị lớn nhất và nhỏ nhất của các điểm này sẽ được dùng để tự động tạo ra giới hạn trên (Max) và giới hạn dưới (Min) của trục Y sao cho đường biểu đồ nằm vừa vặn, đẹp mắt
  nhất trong khung hình.
- Thủ công (Manual): Người dùng ép buộc biểu đồ phải cố định giới hạn Max và Min của trục Y theo một con số cụ thể, bất chấp dữ liệu thực tế cao hay thấp hơn ngưỡng này. (Ví dụ: Luôn hiển thị thang nhiệt độ từ 0 đến 100°C).

2. Logic hoạt động trong file trend.js

Phần này được xử lý chủ yếu thông qua hàm changeScale() và setAxisY().

Bước 1: Giao diện và Biến lưu trữ

- Dropdown chọn chế độ: #scale select (Value 0 là Auto, 1 là Manual).
- Ô nhập Max: #maxValue input
- Ô nhập Min: #smallValue input
- Trạng thái này được lưu vào Cookie của trình duyệt (trendScale, trendMax, trendMin) để giữ nguyên cấu hình ngay cả khi người dùng F5 tải lại trang.

Bước 2: Hàm changeScale() - Xử lý sự kiện khi thay đổi chế độ
Khi người dùng đổi từ Auto sang Manual hoặc ngược lại, hàm này kích hoạt:

    1 function changeScale() {
    2     $("#scale select, #maxValue input, #smallValue input").change(function() {
    3         var value = $("#scale select").val();
    4         // ... (lấy giá trị max, min từ input) ...
    5
    6         if (value == "1") { // Chế độ THỦ CÔNG
    7             maxScale = max;
    8             minScale = min;
    9             // Mở khóa cho phép nhập ô Max/Min

10 $("#maxValue input, #smallValue input").removeAttr("disabled");
11 } else { // Chế độ TỰ ĐỘNG
12 // maxScale, minScale mặc định là null
13 // Khóa không cho nhập ô Max/Min
14 $("#maxValue input, #smallValue input").attr("disabled", "disabled");
15 }
16
17 // Cập nhật lại cấu hình cho toàn bộ các trục Y hiện có
18 for ( var i = 0; i < trendChart.yAxis.length; i++) {
19 trendChart.yAxis[i].update({
20 max : maxScale, // Nếu là Auto, giá trị này truyền vào là null
21 min : minScale // Nếu là Auto, giá trị này truyền vào là null
22 }, false);
23 }
24 trendChart.redraw(); // Vẽ lại biểu đồ ngay lập tức
25 });
26 }

Bước 3: Hàm setAxisY() - Khởi tạo lúc vẽ biểu đồ mới
Khi load dữ liệu lần đầu, trục Y được tạo ra cũng tuân thủ quy tắc này:

- Đọc trạng thái hiện tại của dropdown #scale select.
- Tạo object cấu hình cho Highcharts:

1 \_yAxis.push({ // Y軸目盛り
2 // ... các cấu hình khác ...
3 max : maxScale, // null nếu Auto, số cụ thể nếu Manual
4 min : minScale, // null nếu Auto, số cụ thể nếu Manual
5 });

- Điểm mấu chốt của Highcharts: Khi thuộc tính max và min của đối tượng yAxis bằng null hoặc undefined, Highcharts sẽ kích hoạt thuật toán Auto Scaling. Thuật toán này tự tìm cực đại/cực tiểu của dữ liệu, có thể cộng thêm một chút padding (khoảng đệm) để đường đồ thị không
  chạm sát viền trên/dưới.

3. Ngoại lệ và Hạn chế cần lưu ý (Tuân thủ logic nghiệp vụ)

- Tính đồng bộ: Khi bạn chọn "Thủ công" và nhập Max/Min, TOÀN BỘ các trục Y của tất cả các đơn vị (dù là nhiệt độ °C, điện áp V hay áp suất Pa) đều bị ép chung vào cùng một khoảng Max/Min đó. Điều này đôi khi làm mất ý nghĩa nếu các điểm đo có biên độ dao động quá khác biệt
  (ví dụ gộp chung áp suất 1000 Pa và dòng điện 2 A).
- Trục giả (Dummy Axis / Navigator): Trong vòng lặp update yAxis, có một dòng if(trendChart.series[i].name == "Navigator") { continue; }. Điều này đảm bảo dải trượt (navigator) ở dưới cùng màn hình (dùng để thu phóng thời gian) không bị ảnh hưởng bởi setting Manual này, nó
  luôn Auto để hiển thị toàn cảnh dữ liệu.
- Kiểm tra số hợp lệ (`isNumber`): Trước khi áp dụng giá trị Thủ công, code có hàm regex để kiểm tra người dùng có nhập đúng định dạng số (nguyên, âm, thập phân) hay không. Nếu nhập chữ, nó sẽ tự động bị bỏ qua và coi như null.

**************************************\_\_\_************************************** Tính năng chia vạch theo điểm và theo đơn vị bằng select **********************\_**********************

tính năng chia vạch theo điểm (Point) và theo đơn vị (Unit) chính xác là được điều khiển bởi một thẻ `<select>` khác, nằm ở dropdown có id là #yGroup.

Logic phân nhóm này rất thông minh để tối ưu không gian hiển thị. Dưới đây là phân tích chi tiết về cơ chế hoạt động của logic chọn "Theo điểm" (Point) và "Theo đơn vị" (Unit):

1. Giao diện và Sự kiện (File trend.js)

- UI Dropdown: Dropdown này có id #yGroup select. Nó có 2 giá trị:
  - 0: Tách riêng theo từng Điểm (Point).
  - 1: Gộp chung theo Đơn vị (Unit).
- Hàm bắt sự kiện (`changeYGroup`):
  Khi bạn đổi giá trị trong dropdown này, code sẽ lưu lựa chọn vào Cookie (trendYGroup), sau đó gọi lệnh `location = "";` để tải lại trang (reload). Việc tải lại trang đảm bảo toàn bộ dữ liệu, trục Y và biểu đồ được vẽ lại từ đầu một cách sạch sẽ theo nhóm mới.

2. Hai mảng logic cốt lõi

Trái tim của tính năng này nằm ở việc hệ thống tạo ra 2 mảng (Array) để "ánh xạ" (mapping) xem đường đồ thị thứ $i$ sẽ được vẽ trên trục Y thứ mấy.

- yAxisPattern: Dùng cho chế độ "Theo điểm" (Mặc định).
- yAxisUnitPattern: Dùng cho chế độ "Theo đơn vị".

3. Logic: Chế độ "Theo điểm" (Point Mode)

Khi chọn 0, hệ thống sử dụng yAxisPattern. Logic tạo mảng này cực kỳ đơn giản (trong hàm initSeries):

1 // Mảng ánh xạ 1-1
2 yAxisPattern = new Array(data.length);
3 for (i = 0; i < data.length; i++) {
4 yAxisPattern[i] = i + trendDummy;
5 }
6 // Kết quả: yAxisPattern = [1, 2, 3, 4, 5...]
7 // -> Điểm 1 vẽ ở trục 1, Điểm 2 vẽ ở trục 2...

4. Logic: Chế độ "Theo đơn vị" (Unit Mode) - Thuật toán Gộp

Khi chọn 1, hệ thống sử dụng mảng yAxisUnitPattern. Mảng này được tính toán rất kỹ trong hàm analyzeNewData thông qua một thuật toán tìm kiếm ngược (backward search).

Giả sử bạn chọn 4 điểm đo có đơn vị lần lượt là: `["kW", "°C", "kW", "V"]`

Thuật toán chạy như sau:

1.  Khởi tạo: Biến đếm counter = 0. Điểm đầu tiên (Index 0 - "kW") luôn được cấp trục đầu tiên.
    - yAxisUnitPattern[0] = 0. Tăng counter = 1.
2.  Duyệt Điểm thứ 2 (Index 1 - "°C"):
    - Nhìn ngược lại xem có điểm nào trước nó giống đơn vị "°C" không? Không có.
    - Cấp trục mới: yAxisUnitPattern[1] = 1. Tăng counter = 2.
3.  Duyệt Điểm thứ 3 (Index 2 - "kW"):
    - Nhìn ngược lại xem có điểm nào giống "kW" không? CÓ! Điểm Index 0 là "kW".
    - Lấy luôn chỉ số trục của Index 0 gán cho Index 2.
    - yAxisUnitPattern[2] = yAxisUnitPattern[0] = 0. (Không tăng counter).
4.  Duyệt Điểm thứ 4 (Index 3 - "V"):
    - Nhìn ngược lại tìm "V". Không có.
    - Cấp trục mới: yAxisUnitPattern[3] = 2. Tăng counter = 3.

Kết quả cuối cùng của thuật toán:
yAxisUnitPattern = [0, 1, 0, 2]

5. Highcharts áp dụng 2 mảng này như thế nào?

Khi bắt đầu vẽ các đường lên biểu đồ (hàm makeSeries), code sẽ kiểm tra dropdown #yGroup:

    1 // Chọn mảng ánh xạ dựa vào Dropdown
    2 var yAxisArray = yAxisPattern;
    3 if ($("#yGroup select").val() == "1") {
    4     yAxisArray = yAxisUnitPattern;
    5 }
    6
    7 // Khi tạo cấu hình cho 1 đường (series) trong Highcharts:
    8 _series.push({
    9     // ...

10 name : dynamic_series_name[i], // Tên điểm đo
11 yAxis : yAxisArray[i], // <--- CHỖ QUYẾT ĐỊNH NẰM Ở ĐÂY
12 data : \_data
13 });

Nhờ dòng `yAxis : yAxisArray[i]`, Highcharts sẽ biết:

- Nếu yAxisArray là [0, 1, 2, 3] (Theo Điểm): Nó vẽ 4 điểm lên 4 thang đo Y khác nhau.
- Nếu yAxisArray là [0, 1, 0, 2] (Theo Đơn vị): Nó sẽ vẽ đường đồ thị của Điểm 1 và Điểm 3 chung lên cùng một thang đo (Trục 0). Nhờ vậy, chúng dóng chung một cột mức giá trị, người dùng dễ dàng so sánh độ lớn của 2 điểm có cùng đơn vị "kW".

6. Logic Dọn dẹp khoảng cách (Offset)

Nếu bạn gộp điểm chung đơn vị, thì số lượng trục Y hiển thị trên màn hình sẽ ít đi. Hàm adjustYOffset() sẽ làm nhiệm vụ dọn dẹp không gian:
Nó kiểm tra xem trục nào bị trùng thì sẽ bỏ qua không cộng thêm pixel khoảng cách (50px) nữa. Nhờ vậy, thay vì để lại một khoảng trống to đùng giữa các trục Y bên trái màn hình, các trục sẽ tự động dồn khít lại với nhau rất mượt mà.
<<<<<<< HEAD
=======
>>>>>>> ebd586b (feat(ui): init page trend)
=======
>>>>>>> d0f4ba1 (feat(api): intergartion api trend graph)
