import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def create_report():
    doc = docx.Document()

    # Thiết lập lề trang chuẩn báo cáo (Top/Bottom 2cm, Left 3cm, Right 2cm)
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(0.8)

    # Helper format màu và nền bảng
    def set_cell_background(cell, fill_hex):
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        cell._tc.get_or_add_tcPr().append(shading)

    def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = OxmlElement('w:tcMar')
        for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
            node = OxmlElement(f'w:{m}')
            node.set(qn('w:w'), str(val))
            node.set(qn('w:type'), 'dxa')
            tcMar.append(node)
        tcPr.append(tcMar)

    def add_styled_heading(text, level, color_rgb=(15, 23, 42)):
        h = doc.add_heading(text, level=level)
        h.paragraph_format.space_before = Pt(12)
        h.paragraph_format.space_after = Pt(4)
        h.paragraph_format.keep_with_next = True
        for r in h.runs:
            r.font.name = 'Times New Roman'
            r.font.color.rgb = RGBColor(*color_rgb)
        return h

    def add_body_p(text="", bold_prefix="", space_after=4):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.name = 'Times New Roman'
            r_bold.font.size = Pt(12)
            r_bold.font.bold = True
            r_bold.font.color.rgb = RGBColor(15, 23, 42)
        if text:
            r_text = p.add_run(text)
            r_text.font.name = 'Times New Roman'
            r_text.font.size = Pt(12)
            r_text.font.color.rgb = RGBColor(51, 65, 85)
        return p

    def add_code_block(code_text):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        set_cell_background(cell, 'F8FAFC')
        set_cell_margins(cell, top=120, bottom=120, left=200, right=200)
        
        # Đường viền bên trái màu xanh đậm
        tcPr = cell._tc.get_or_add_tcPr()
        borders = parse_xml(
            f'<w:tcBorders {nsdecls("w")}>'
            f'<w:left w:val="single" w:sz="24" w:space="0" w:color="0284C7"/>'
            f'<w:top w:val="none"/>'
            f'<w:right w:val="none"/>'
            f'<w:bottom w:val="none"/>'
            f'</w:tcBorders>'
        )
        tcPr.append(borders)
        
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.05
        r = p.add_run(code_text.strip())
        r.font.name = 'Consolas'
        r.font.size = Pt(9.5)
        r.font.color.rgb = RGBColor(30, 41, 59)
        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # =========================================================================
    # TRANG TIÊU ĐỀ (HEADER BÁO CÁO)
    # =========================================================================
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_p.paragraph_format.space_before = Pt(10)
    title_p.paragraph_format.space_after = Pt(2)
    r1 = title_p.add_run("BÀI KIỂM TRA THƯỜNG XUYÊN 2 (TX2) / BÀI TẬP LỚN\n")
    r1.font.name = 'Times New Roman'
    r1.font.size = Pt(14)
    r1.font.bold = True
    r1.font.color.rgb = RGBColor(71, 85, 105)

    r2 = title_p.add_run("HỌC PHẦN: KIỂM THỬ PHẦN MỀM (IT6084)\n")
    r2.font.name = 'Times New Roman'
    r2.font.size = Pt(15)
    r2.font.bold = True
    r2.font.color.rgb = RGBColor(30, 41, 59)

    r3 = title_p.add_run("BÁO CÁO THIẾT KẾ & THỰC THI KIỂM THỬ TÍCH HỢP (INTEGRATION TESTING)\n")
    r3.font.name = 'Times New Roman'
    r3.font.size = Pt(17)
    r3.font.bold = True
    r3.font.color.rgb = RGBColor(2, 132, 199)

    sub_p = doc.add_paragraph()
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_p.paragraph_format.space_after = Pt(18)
    r_sub = sub_p.add_run("Dự án: Hệ thống Thương mại Điện tử Thời trang Cao cấp NOIR ATELIER\n"
                          "Đối tượng kiểm thử: Luồng Xác thực Đăng nhập & Quản lý Giỏ hàng Đối soát Tồn kho")
    r_sub.font.name = 'Times New Roman'
    r_sub.font.size = Pt(12)
    r_sub.font.italic = True
    r_sub.font.color.rgb = RGBColor(100, 116, 139)

    # Đường kẻ ngang phân cách
    div_p = doc.add_paragraph()
    div_p.paragraph_format.space_after = Pt(12)
    div_r = div_p.add_run("―" * 58)
    div_r.font.color.rgb = RGBColor(203, 213, 225)
    div_p.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # =========================================================================
    # MỤC 1: LỰA CHỌN VÀ MÔ TẢ 2 ĐIỂM TÍCH HỢP QUAN TRỌNG
    # =========================================================================
    add_styled_heading("1. LỰA CHỌN & MÔ TẢ CÁC ĐIỂM TÍCH HỢP QUAN TRỌNG", level=1, color_rgb=(2, 132, 199))
    
    add_body_p(
        "Trong kiến trúc website thương mại điện tử NOIR ATELIER, các đơn nguyên chức năng sau khi được kiểm thử đơn vị "
        "(Unit Testing) cần được tích hợp để bảo đảm luồng dữ liệu nghiệp vụ không bị sai lệch cấu trúc (Interface Mismatch) "
        "hoặc gián đoạn giao tiếp. Nhóm nghiên cứu lựa chọn 02 điểm tích hợp trọng yếu và có tần suất giao dịch cao nhất:"
    )

    # --- 1.1. Điểm tích hợp 1 ---
    add_styled_heading("1.1. Điểm tích hợp 1: Quy trình Xác thực Đăng nhập (Auth Controller ⟷ Database ⟷ Bcrypt)", level=2)
    add_body_p(
        "Xử lý xác thực danh tính khách hàng khi đăng nhập vào hệ sinh thái. Điểm tích hợp này đòi hỏi sự phối hợp "
        "đồng bộ giữa tầng tiếp nhận HTTP Request, tầng truy vấn dữ liệu người dùng từ CSDL, và thư viện mật mã học Bcrypt.",
        bold_prefix="• Mục đích nghiệp vụ: "
    )
    add_body_p("Các thành phần tham gia:", bold_prefix="• ")
    add_body_p("Giao diện nhập liệu form đăng nhập gửi yêu cầu POST /api/auth/login.", bold_prefix="   1. Client (React UI / Postman): ")
    add_body_p("Nhận payload, kiểm tra sơ bộ dữ liệu, điều phối truy vấn CSDL và kích hoạt so khớp mật khẩu.", bold_prefix="   2. Auth Controller (server/routes/auth.js): ")
    add_body_p("Tầng giao tiếp CSDL, chịu trách nhiệm tìm kiếm tài khoản theo email qua hàm findUserByEmail().", bold_prefix="   3. Database Adapter (dbAdapter.js): ")
    add_body_p("Thư viện mật mã học chuyên dụng, thực hiện giải mã hàm băm một chiều và so sánh mật khẩu qua hàm bcrypt.compare().", bold_prefix="   4. Thư viện Bcrypt (bcryptjs): ")

    add_body_p("Sơ đồ luồng giao tiếp tuần tự (Sequence Flow):", bold_prefix="• ")
    flow_point_1 = (
        "[1] Client ──────(POST /api/auth/login {email, password})─────> [2] Auth Controller\n"
        "                                                                       │\n"
        "                                           [findUserByEmail(email)]    ▼\n"
        "[3] Database Adapter <─────────────────────────────────────────────────┤\n"
        "         │\n"
        "         └────(User Record {id, email, password: hashedPassword})────> │\n"
        "                                                                       │\n"
        "                                           [bcrypt.compare(pw, hash)]  ▼\n"
        "[4] Thư viện Bcrypt <──────────────────────────────────────────────────┤\n"
        "         │\n"
        "         └────────────────(isMatch: true / false)────────────────────> │\n"
        "                                                                       │\n"
        "[1] Client <──────────────[HTTP 200 OK / 400 Bad Request]──────────────┘"
    )
    add_code_block(flow_point_1)

    add_body_p("Bảng phân tích dữ liệu trao đổi:", bold_prefix="• ")
    
    # Bảng dữ liệu điểm 1
    t1 = doc.add_table(rows=4, cols=3)
    t1.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_t1 = ["Giao diện giao tiếp", "Dữ liệu gửi (Input)", "Dữ liệu phản hồi (Output)"]
    for i, h in enumerate(headers_t1):
        cell = t1.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0284C7')
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.color.rgb = RGBColor(255, 255, 255)

    data_t1 = [
        ("Client ⟷ Auth Controller", "Payload JSON { email, password }", "HTTP Status (200, 400, 404) kèm JSON { success, message, user }"),
        ("Auth Controller ⟷ dbAdapter", "Chuỗi email đã chuẩn hóa (normalizedEmail)", "Đối tượng User đầy đủ kèm trường password đã hash hoặc null"),
        ("Auth Controller ⟷ Bcrypt", "Mật khẩu gốc (plain text) & Mật khẩu băm (hashedPassword)", "Giá trị Boolean (true nếu trùng khớp, false nếu sai mật khẩu)")
    ]
    for row_idx, data in enumerate(data_t1, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 1 else 'FFFFFF'
        for col_idx, text in enumerate(data):
            cell = t1.cell(row_idx, col_idx)
            cell.text = text
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
            p = cell.paragraphs[0]
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(11)

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # --- 1.2. Điểm tích hợp 2 ---
    add_styled_heading("1.2. Điểm tích hợp 2: Quản lý Giỏ hàng & Kiểm tra Tồn kho (Cart ⟷ cartManager ⟷ Stock)", level=2)
    add_body_p(
        "Bảo đảm tính toàn vẹn giữa hành vi thay đổi số lượng mặt hàng của khách hàng với năng lực cung ứng tồn kho "
        "thực tế tại kho hàng, ngăn chặn tuyệt đối tình trạng đặt vượt quá lượng hàng có sẵn (Overselling).",
        bold_prefix="• Mục đích nghiệp vụ: "
    )
    add_body_p("Các thành phần tham gia:", bold_prefix="• ")
    add_body_p("Nơi người dùng thao tác bấm tăng [+] hoặc giảm [-] số lượng sản phẩm.", bold_prefix="   1. Giao diện Giỏ hàng (Cart Component): ")
    add_body_p("Chứa phương thức updateItemQuantity() xử lý toàn bộ logic tính toán và rẽ nhánh.", bold_prefix="   2. Bộ điều phối Giỏ hàng (cartManager.js): ")
    add_body_p("Cung cấp chỉ số tồn kho tối đa (maxStock) tương ứng với từng sản phẩm/biến thể.", bold_prefix="   3. Dữ liệu Kho hàng (Product Catalog / maxStock): ")
    add_body_p("Nơi lưu trữ danh sách mặt hàng sau khi đã qua kiểm tra và cập nhật thành công.", bold_prefix="   4. Bộ nhớ Giỏ hàng (Cart State): ")

    add_body_p("Sơ đồ luồng giao tiếp tuần tự (Sequence Flow):", bold_prefix="• ")
    flow_point_2 = (
        "[1] Cart UI ────(updateItemQuantity(cartItems, cartKey, delta, maxStock))───> [2] cartManager\n"
        "                                                                                    │\n"
        "                                           [1. Tìm itemIndex theo cartKey]          ▼\n"
        "                                           [2. Lấy giới hạn tồn kho maxStock]       │\n"
        "                                           [3. Tính newQuantity = current + delta]   │\n"
        "                                                                                    │\n"
        "        ┌─────────────── TRƯỜNG HỢP 1: 0 < newQuantity <= maxStock ────────────────┤\n"
        "        │  Cập nhật mảng giỏ hàng: cartItems[index].quantity = newQuantity         │\n"
        "        │  Phản hồi: { success: true, action: 'UPDATED', items }                   │\n"
        "        │                                                                          │\n"
        "        ├─────────────── TRƯỜNG HỢP 2: newQuantity > maxStock ─────────────────────┤\n"
        "        │  Chặn cập nhật, bảo toàn số lượng cũ                                    │\n"
        "        │  Phản hồi: { success: false, message: 'Số lượng yêu cầu vượt quá tồn kho'}│\n"
        "        │                                                                          │\n"
        "        └─────────────── TRƯỜNG HỢP 3: newQuantity <= 0 ───────────────────────────┤\n"
        "           Lọc bỏ sản phẩm: filter(item.cartKey !== cartKey)                       │\n"
        "           Phản hồi: { success: true, action: 'REMOVED', items }                   ▼\n"
        "[1] Cart UI <───────────────────────────────────────────────────────────────────────┘"
    )
    add_code_block(flow_point_2)

    add_body_p("Bảng phân tích dữ liệu trao đổi:", bold_prefix="• ")
    t2 = doc.add_table(rows=4, cols=3)
    t2.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers_t1):
        cell = t2.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0284C7')
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.color.rgb = RGBColor(255, 255, 255)

    data_t2 = [
        ("Cart UI ⟷ cartManager", "Mảng cartItems, mã cartKey, số lượng thay đổi delta (+1, -1), tồn kho maxStock", "Object { success: boolean, action: string, items: Array, message: string }"),
        ("cartManager ⟷ Kho hàng", "Mã nhận diện sản phẩm / mã biến thể", "Chỉ số tồn kho khả dụng hiện hành (maxStock)"),
        ("cartManager ⟷ Cart State", "Mảng dữ liệu giỏ hàng mới đã điều chỉnh số lượng hoặc đã loại bỏ sản phẩm", "Trạng thái giỏ hàng cập nhật hiển thị đồng bộ lên giao diện")
    ]
    for row_idx, data in enumerate(data_t2, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 1 else 'FFFFFF'
        for col_idx, text in enumerate(data):
            cell = t2.cell(row_idx, col_idx)
            cell.text = text
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
            p = cell.paragraphs[0]
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(11)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # =========================================================================
    # MỤC 2 & 3: LỰA CHỌN VÀ GIẢI THÍCH CHIẾN LƯỢC KIỂM THỬ
    # =========================================================================
    add_styled_heading("2. LỰA CHỌN CHIẾN LƯỢC KIỂM THỬ TÍCH HỢP", level=1, color_rgb=(2, 132, 199))
    add_body_p(
        "Nhóm nghiên cứu quyết định lựa chọn Chiến lược kiểm thử Sandwich (Hybrid Integration Testing) "
        "thay vì áp dụng Top-down hay Bottom-up đơn lẻ.",
        bold_prefix="• Quyết định lựa chọn: "
    )

    add_styled_heading("3. GIẢI THÍCH LÝ DO LỰA CHỌN CHIẾN LƯỢC SANDWICH", level=1, color_rgb=(2, 132, 199))
    add_body_p(
        "Kiến trúc website NOIR ATELIER chia thành 3 tầng rõ rệt: Tầng giao diện người dùng (Top), "
        "Tầng điều phối nghiệp vụ API (Middle), và Tầng lưu trữ CSDL/Thư viện xử lý thuật toán (Bottom). "
        "Chiến lược Sandwich kết hợp hài hòa ưu điểm của cả hai hướng tiếp cận:",
        bold_prefix="1. Phù hợp với kiến trúc phân tầng hệ thống: "
    )
    add_body_p(
        "Các module thuật toán tính toán giỏ hàng (cartManager) và giải mã mật khẩu (bcrypt) là những đơn vị logic nền tảng, "
        "đòi hỏi tính ổn định và chính xác tuyệt đối. Tiếp cận từ dưới lên cho phép kiểm tra kỹ lưỡng các hàm này bằng Test Drivers "
        "trước khi ghép nối lên tầng trên.",
        bold_prefix="2. Tiếp cận Từ dưới lên (Bottom-up) cho tầng logic lõi: "
    )
    add_body_p(
        "Khi kiểm thử luồng đăng nhập từ Controller API đi xuống CSDL, nếu CSDL đám mây (MongoDB Atlas) chưa sẵn sàng hoặc gặp sự cố mạng, "
        "nhóm có thể sử dụng cơ chế Test Stub / Fallback về file dữ liệu cục bộ users.json. Cách tiếp cận này giúp kiểm thử toàn diện "
        "luồng người dùng từ trên xuống mà không bị tắc nghẽn bởi hạ tầng mạng.",
        bold_prefix="3. Tiếp cận Từ trên xuống (Top-down) với Test Stub: "
    )
    add_body_p(
        "Chiến lược Sandwich cho phép cô lập chính xác nguyên nhân lỗi: do thuật toán xử lý nội bộ của từng hàm hay do sự không tương thích "
        "trong định dạng dữ liệu truyền nhận giữa các tầng.",
        bold_prefix="4. Tối ưu chi phí và định vị lỗi sớm (Early Fault Isolation): "
    )

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # =========================================================================
    # MỤC 4: THIẾT KẾ TỐI THIỂU 6 CA KIỂM THỬ TÍCH HỢP
    # =========================================================================
    add_styled_heading("4. THIẾT KẾ MA TRẬN 6 CA KIỂM THỬ TÍCH HỢP (TEST CASES)", level=1, color_rgb=(2, 132, 199))
    add_body_p(
        "Nhóm thiết kế 06 ca kiểm thử tích hợp chi tiết bao quát cả trường hợp thành công (Positive), trường hợp lỗi nghiệp vụ (Negative) "
        "và trường hợp biên tồn kho (Boundary Condition), phân bố đều cho cả 2 điểm tích hợp:"
    )

    t3 = doc.add_table(rows=7, cols=8)
    t3.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_t3 = ["Mã TC", "Điểm tích hợp", "Tên ca kiểm thử", "Phân loại", "Tiền điều kiện", "Dữ liệu đầu vào (Input)", "Các bước thực hiện", "Kết quả mong đợi (Expected)"]
    for i, h in enumerate(headers_t3):
        cell = t3.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0284C7')
        set_cell_margins(cell, top=100, bottom=100, left=80, right=80)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.size = Pt(10)
        p.runs[0].font.bold = True
        p.runs[0].font.color.rgb = RGBColor(255, 255, 255)

    cases_data = [
        ("TC01", "Điểm 1\n(Auth-DB-Bcrypt)", "Đăng nhập thành công khi nhập đúng thông tin", "Positive\n(Thành công)", "Tài khoản test@noir.vn đã tồn tại trong CSDL với pass '123456'", "email: 'test@noir.vn'\npassword: 'CorrectPassword@123'", "1. Gửi request POST /api/auth/login\n2. CSDL tìm user\n3. Bcrypt so khớp mật khẩu", "HTTP 200 OK, success: true, message: 'Đăng nhập thành công!', trả về thông tin user."),
        ("TC02", "Điểm 1\n(Auth-DB-Bcrypt)", "Đăng nhập thất bại do nhập sai mật khẩu", "Negative\n(Lỗi)", "Tài khoản khachhang@noir.vn có trong CSDL", "email: 'khachhang@noir.vn'\npassword: 'SaiMatKhau999'", "1. Gửi request đăng nhập sai mật khẩu\n2. CSDL trả về user\n3. Bcrypt phát hiện không khớp", "HTTP 400 Bad Request, success: false, message: 'Mật khẩu không chính xác.'."),
        ("TC03", "Điểm 1\n(Auth-DB-Bcrypt)", "Đăng nhập với email không tồn tại trong CSDL", "Negative\n(Lỗi)", "Email chưa từng đăng ký trong hệ thống", "email: 'khong_ton_tai@noir.vn'\npassword: 'Password123'", "1. Gửi request với email lạ\n2. CSDL tìm kiếm trả về null", "HTTP 404 Not Found, success: false, message: 'Tài khoản không tồn tại. Vui lòng đăng ký.'"),
        ("TC04", "Điểm 2\n(Cart-Stock)", "Tăng số lượng sản phẩm khi còn đủ tồn kho", "Positive\n(Thành công)", "Giỏ có 2 áo sơ mi; Kho hàng maxStock = 10", "cartKey: 'ao-so-mi-trang-L'\ndelta: +3, maxStock: 10", "1. Gọi updateItemQuantity()\n2. Tính 2 + 3 = 5 <= 10 (Hợp lệ)", "success: true, action: 'UPDATED', số lượng mặt hàng cập nhật thành 5."),
        ("TC05", "Điểm 2\n(Cart-Stock)", "Yêu cầu số lượng vượt quá tồn kho tối đa", "Negative\n(Quá tồn kho)", "Giỏ có 8 quần âu; Kho hàng maxStock = 10", "cartKey: 'quan-au-den-32'\ndelta: +5, maxStock: 10", "1. Gọi updateItemQuantity()\n2. Tính 8 + 5 = 13 > 10 (Vượt tồn kho)", "success: false, message: 'Số lượng yêu cầu vượt quá tồn kho', giữ nguyên số lượng là 8."),
        ("TC06", "Điểm 2\n(Cart-Stock)", "Giảm số lượng về 0 tự động xóa khỏi giỏ", "Boundary\n(Xóa tự động)", "Giỏ đang có 1 áo polo duy nhất", "cartKey: 'ao-polo-M'\ndelta: -1, maxStock: 10", "1. Gọi updateItemQuantity()\n2. Tính 1 - 1 = 0 <= 0 (Kích hoạt xóa)", "success: true, action: 'REMOVED', mảng giỏ hàng rỗng (length = 0).")
    ]

    for row_idx, row_data in enumerate(cases_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 1 else 'FFFFFF'
        for col_idx, text in enumerate(row_data):
            cell = t3.cell(row_idx, col_idx)
            cell.text = text
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=80, bottom=80, left=60, right=60)
            p = cell.paragraphs[0]
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(9.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # =========================================================================
    # MỤC 5: THỰC THI & MINH CHỨNG KẾT QUẢ KIỂM THỬ
    # =========================================================================
    add_styled_heading("5. THỰC THI KIỂM THỬ TÍCH HỢP & MINH CHỨNG KẾT QUẢ", level=1, color_rgb=(2, 132, 199))
    add_body_p(
        "Nhóm thực hiện tự động hóa toàn bộ 06 ca kiểm thử tích hợp (vượt yêu cầu tối thiểu 02 ca của đề bài). "
        "Bộ mã kiểm thử được lưu trữ tại file: src/test/integration/auth_integration.test.js và chạy thông qua Vitest Test Runner."
    )
    
    add_body_p("Lệnh thực thi trong Terminal:", bold_prefix="• ")
    add_code_block("npm run test:integration")

    add_body_p("Kết quả thực thi thực tế (Terminal Output Evidence):", bold_prefix="• ")
    terminal_output = (
        "> shop@0.0.0 test:integration\n"
        "> vitest run src/test/integration\n\n"
        " RUN  v2.1.9 E:/shop\n\n"
        " ✓ src/test/integration/auth_integration.test.js (6 tests) 302ms\n"
        "   ✓ Điểm tích hợp 1: Xác thực Đăng nhập (Client <-> API Controller <-> CSDL & Bcrypt)\n"
        "     ✓ TC01 [Thành công]: Nhập đúng email và mật khẩu -> CSDL tìm thấy user, Bcrypt so khớp đúng -> Đăng nhập 200 OK\n"
        "     ✓ TC02 [Lỗi]: Nhập đúng email nhưng sai mật khẩu -> Bcrypt phát hiện không khớp -> Báo lỗi 400\n"
        "     ✓ TC03 [Lỗi]: Đăng nhập với email không tồn tại trong CSDL -> Báo lỗi 404\n"
        "   ✓ Điểm tích hợp 2: Quản lý Giỏ hàng & Đối soát Tồn kho (Cart <-> cartManager <-> maxStock)\n"
        "     ✓ TC04 [Thành công]: Tăng số lượng sản phẩm khi còn đủ tồn kho (newQuantity <= maxStock) -> Cập nhật UPDATED\n"
        "     ✓ TC05 [Lỗi vượt tồn kho]: Yêu cầu số lượng vượt quá tồn kho thực tế (newQuantity > maxStock) -> Từ chối\n"
        "     ✓ TC06 [Tự động xóa]: Giảm số lượng về <= 0 -> Bộ quản lý tự động loại bỏ sản phẩm khỏi giỏ hàng REMOVED\n\n"
        " Test Files  1 passed (1)\n"
        "      Tests  6 passed (6)\n"
        "   Duration  302ms"
    )
    add_code_block(terminal_output)

    add_body_p("Bảng tổng hợp kết quả thực nghiệm:", bold_prefix="• ")
    t4 = doc.add_table(rows=7, cols=5)
    t4.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_t4 = ["Mã TC", "Tên ca kiểm thử", "Kết quả mong đợi", "Kết quả thực tế", "Trạng thái"]
    for i, h in enumerate(headers_t4):
        cell = t4.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0284C7')
        set_cell_margins(cell, top=100, bottom=100, left=100, right=100)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.color.rgb = RGBColor(255, 255, 255)

    exec_data = [
        ("TC01", "Đăng nhập đúng tài khoản", "HTTP 200 OK, đúng user", "Status: 200, success: true, đúng email", "PASS (Đạt)"),
        ("TC02", "Đăng nhập sai mật khẩu", "HTTP 400, 'Mật khẩu không chính xác'", "Status: 400, message khớp mong đợi", "PASS (Đạt)"),
        ("TC03", "Email không có trong CSDL", "HTTP 404, 'Tài khoản không tồn tại'", "Status: 404, message khớp mong đợi", "PASS (Đạt)"),
        ("TC04", "Tăng số lượng hợp lệ trong kho", "action: 'UPDATED', quantity = 5", "success: true, action: 'UPDATED', số lượng = 5", "PASS (Đạt)"),
        ("TC05", "Tăng số lượng vượt quá tồn kho", "success: false, cảnh báo vượt tồn kho", "success: false, message báo vượt tồn kho", "PASS (Đạt)"),
        ("TC06", "Giảm số lượng về 0 tự xóa", "action: 'REMOVED', mảng rỗng", "success: true, action: 'REMOVED', items.length = 0", "PASS (Đạt)")
    ]

    for row_idx, row_data in enumerate(exec_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 1 else 'FFFFFF'
        for col_idx, text in enumerate(row_data):
            cell = t4.cell(row_idx, col_idx)
            cell.text = text
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p = cell.paragraphs[0]
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(10)
            if col_idx == 4:
                p.runs[0].font.bold = True
                p.runs[0].font.color.rgb = RGBColor(22, 163, 74) # Màu xanh lá cây

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # =========================================================================
    # MỤC 6: XỬ LÝ THÀNH PHẦN NGOẠI VI (MOCK/STUB) & PHÂN TÍCH GIỚI HẠN
    # =========================================================================
    add_styled_heading("6. KỸ THUẬT MOCK/STUB & PHÂN TÍCH GIỚI HẠN", level=1, color_rgb=(2, 132, 199))
    add_body_p(
        "Nhóm sử dụng cơ chế Test Stub đối với Cơ sở dữ liệu đám mây (MongoDB Atlas) thông qua file users.json "
        "cục bộ tại server/data/users.json và tham số tồn kho giả lập maxStock = 10 trong bài test.",
        bold_prefix="• Thành phần ngoại vi áp dụng Stub/Mock: "
    )
    add_body_p(
        "Bảo đảm tính độc lập (Test Independence), cho phép bài kiểm thử thực thi ở mọi môi trường offline, "
        "tăng tốc độ thực thi (chỉ 0.3 giây), không làm bẩn dữ liệu thật trên CSDL Production và không phụ thuộc đường truyền Internet.",
        bold_prefix="• Mục đích sử dụng: "
    )
    add_body_p("Nhóm thẳng thắn đánh giá 04 giới hạn cốt lõi của phương pháp kiểm thử này:", bold_prefix="• Phân tích giới hạn kỹ thuật (Critical Limitations): ")
    add_body_p("Stub CSDL cục bộ và biến bộ nhớ phản hồi ngay lập tức (< 1 ms), trong khi kết nối thực tế lên MongoDB Atlas qua mạng Internet mất từ 50 - 200 ms. Bài test chưa đo lường được các rủi ro Network Timeout.", bold_prefix="   1. Không phản ánh độ trễ mạng thực tế (Network Latency): ")
    add_body_p("Kiểm thử tích hợp chạy tuần tự trong 1 tiến trình (Single-thread), chưa mô phỏng được kịch bản nhiều người dùng cùng bấm mua đồng thời khi kho chỉ còn duy nhất 1 sản phẩm cuối cùng.", bold_prefix="   2. Bỏ qua tình trạng tranh chấp tài nguyên (Concurrency / Race Condition): ")
    add_body_p("Khi dùng file JSON giả lập, các cơ chế khóa giao dịch ACID (Transactions), Index đánh chỉ mục và kết nối SSL/TLS của CSDL thật bị bỏ qua.", bold_prefix="   3. Bỏ qua tính năng giao dịch CSDL thực tế: ")
    add_body_p("Nếu mô hình dữ liệu trên server thật có thay đổi cấu trúc bảng/schema mà Test Stub chưa kịp cập nhật, bài test vẫn có thể báo PASS nhưng thực tế khi chạy Production sẽ phát sinh lỗi.", bold_prefix="   4. Nguy cơ trôi dạt hành vi (Behavioral Drift): ")

    # =========================================================================
    # MỤC 7: KẾT LUẬN
    # =========================================================================
    add_styled_heading("7. KẾT LUẬN & ĐÁNH GIÁ CHUYÊN MÔN", level=1, color_rgb=(2, 132, 199))
    add_body_p(
        "Qua quá trình thiết kế và thực thi kiểm thử tích hợp cho 02 điểm trọng yếu (Xác thực Đăng nhập & Giỏ hàng Đối soát Tồn kho), "
        "nhóm đã chứng minh được tính nhất quán và tương thích dữ liệu giữa các tầng kiến trúc của hệ thống NOIR ATELIER. "
        "Toàn bộ 6/6 ca kiểm thử đều đạt kết quả kỳ vọng 100%, bảo đảm hệ thống vận hành an toàn trước khi bước vào giai đoạn kiểm thử hệ thống (System Testing) và kiểm thử chấp nhận (UAT)."
    )

    output_path = 'Bao_Cao_TX2_Kiem_Thu_Tich_Hop_IT6084.docx'
    doc.save(output_path)
    try:
        print(f"Created file: {output_path}")
    except Exception:
        pass

if __name__ == '__main__':
    create_report()
