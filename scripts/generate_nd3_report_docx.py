import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn


def create_report(output_path="Bao_Cao_Noi_Dung_3_Kiem_Thu_Tu_Dong_IT6084.docx"):
    doc = docx.Document()

    # Thiết lập lề trang chuẩn báo cáo
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.9)
        section.right_margin = Inches(0.75)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Times New Roman"
    normal_style.font.size = Pt(11.5)

    def set_cell_background(cell, fill_hex):
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        cell._tc.get_or_add_tcPr().append(shading)

    def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = OxmlElement("w:tcMar")
        for m, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
            node = OxmlElement(f"w:{m}")
            node.set(qn("w:w"), str(val))
            node.set(qn("w:type"), "dxa")
            tcMar.append(node)
        tcPr.append(tcMar)

    def set_table_borders(table, color="CBD5E1", sz="4", val="single"):
        tblPr = table._tbl.tblPr
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:left w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:right w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideV w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f"</w:tblBorders>"
        )
        tblPr.append(borders)

    def add_styled_heading(text, level, color_rgb=(15, 23, 42)):
        h = doc.add_heading(text, level=level)
        h.paragraph_format.space_before = Pt(12)
        h.paragraph_format.space_after = Pt(4)
        h.paragraph_format.keep_with_next = True
        for r in h.runs:
            r.font.name = "Times New Roman"
            r.font.bold = True
            r.font.color.rgb = RGBColor(*color_rgb)
            if level == 1:
                r.font.size = Pt(14)
            elif level == 2:
                r.font.size = Pt(12)
        return h

    def add_body_p(text="", bold_prefix="", space_after=4):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.name = "Times New Roman"
            r_bold.font.size = Pt(11.5)
            r_bold.font.bold = True
            r_bold.font.color.rgb = RGBColor(15, 23, 42)
        if text:
            r_text = p.add_run(text)
            r_text.font.name = "Times New Roman"
            r_text.font.size = Pt(11.5)
            r_text.font.color.rgb = RGBColor(51, 65, 85)
        return p

    def add_code_block(code_text):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        set_cell_background(cell, "F8FAFC")
        set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
        tcPr = cell._tc.get_or_add_tcPr()
        borders = parse_xml(
            f'<w:tcBorders {nsdecls("w")}>'
            f'<w:left w:val="single" w:sz="24" w:space="0" w:color="0284C7"/>'
            f'<w:top w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
            f'<w:right w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
            f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
            f"</w:tcBorders>"
        )
        tcPr.append(borders)
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.08
        r = p.add_run(code_text.strip())
        r.font.name = "Consolas"
        r.font.size = Pt(8.8)
        r.font.color.rgb = RGBColor(30, 41, 59)
        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    def add_styled_table(headers, rows, col_widths=None, center_cols=None):
        center_cols = set(center_cols or [])
        tbl = doc.add_table(rows=len(rows) + 1, cols=len(headers))
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        set_table_borders(tbl)

        for i, h_text in enumerate(headers):
            cell = tbl.cell(0, i)
            cell.text = ""
            set_cell_background(cell, "0F172A")
            set_cell_margins(cell, top=85, bottom=85, left=90, right=90)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(h_text)
            r.font.name = "Times New Roman"
            r.font.size = Pt(9.5)
            r.font.bold = True
            r.font.color.rgb = RGBColor(255, 255, 255)
            if col_widths and i < len(col_widths):
                cell.width = Inches(col_widths[i])

        for r_idx, row_data in enumerate(rows, start=1):
            bg = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
            for c_idx, val in enumerate(row_data):
                cell = tbl.cell(r_idx, c_idx)
                cell.text = ""
                set_cell_background(cell, bg)
                set_cell_margins(cell, top=70, bottom=70, left=90, right=90)
                cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                p = cell.paragraphs[0]
                p.paragraph_format.space_after = Pt(0)
                p.paragraph_format.line_spacing = 1.08
                if c_idx in center_cols:
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                r = p.add_run(str(val))
                r.font.name = "Times New Roman"
                r.font.size = Pt(9.2)
                if str(val) in ("PASS", "✅ PASS"):
                    r.font.bold = True
                    r.font.color.rgb = RGBColor(21, 128, 61)
                elif c_idx == 0:
                    r.font.bold = True
                    r.font.color.rgb = RGBColor(15, 23, 42)
                else:
                    r.font.color.rgb = RGBColor(51, 65, 85)
                if col_widths and c_idx < len(col_widths):
                    cell.width = Inches(col_widths[c_idx])

        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    def add_screenshot_placeholder(title, guide):
        p_cap = doc.add_paragraph()
        p_cap.paragraph_format.space_before = Pt(6)
        p_cap.paragraph_format.space_after = Pt(3)
        p_cap.paragraph_format.keep_with_next = True
        r_cap = p_cap.add_run(title)
        r_cap.font.name = "Times New Roman"
        r_cap.font.size = Pt(11)
        r_cap.font.bold = True
        r_cap.font.color.rgb = RGBColor(2, 132, 199)

        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        cell.width = Inches(6.8)
        set_cell_background(cell, "FFFFFF")
        set_cell_margins(cell, top=650, bottom=650, left=200, right=200)
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

        tcPr = cell._tc.get_or_add_tcPr()
        borders = parse_xml(
            f'<w:tcBorders {nsdecls("w")}>'
            f'<w:top w:val="dashed" w:sz="12" w:space="0" w:color="64748B"/>'
            f'<w:left w:val="dashed" w:sz="12" w:space="0" w:color="64748B"/>'
            f'<w:bottom w:val="dashed" w:sz="12" w:space="0" w:color="64748B"/>'
            f'<w:right w:val="dashed" w:sz="12" w:space="0" w:color="64748B"/>'
            f"</w:tcBorders>"
        )
        tcPr.append(borders)

        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(4)
        r1 = p.add_run("[ CHỪA TRỐNG — DÁN ẢNH CHỤP MÀN HÌNH VÀO ĐÂY ]\n")
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(11)
        r1.font.bold = True
        r1.font.color.rgb = RGBColor(100, 116, 139)

        r2 = p.add_run(guide)
        r2.font.name = "Times New Roman"
        r2.font.size = Pt(9.8)
        r2.font.italic = True
        r2.font.color.rgb = RGBColor(100, 116, 139)

        doc.add_paragraph().paragraph_format.space_after = Pt(5)

    # =========================================================================
    # TIÊU ĐỀ BÁO CÁO
    # =========================================================================
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_p.paragraph_format.space_after = Pt(4)

    r_h1 = title_p.add_run("HỌC PHẦN: KIỂM THỬ PHẦN MỀM (IT6084)\n")
    r_h1.font.name = "Times New Roman"
    r_h1.font.size = Pt(14)
    r_h1.font.bold = True
    r_h1.font.color.rgb = RGBColor(30, 41, 59)

    r_h2 = title_p.add_run("BÁO CÁO CHI TIẾT NỘI DUNG 3: XÂY DỰNG VÀ THỰC HIỆN KIỂM THỬ TỰ ĐỘNG (2,0 ĐIỂM)\n")
    r_h2.font.name = "Times New Roman"
    r_h2.font.size = Pt(15)
    r_h2.font.bold = True
    r_h2.font.color.rgb = RGBColor(2, 132, 199)

    sub_p = doc.add_paragraph()
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_p.paragraph_format.space_after = Pt(10)
    r_sub = sub_p.add_run(
        "Dự án: Hệ thống Thương mại Điện tử Thời trang NOIR ATELIER\n"
        "Công nghệ: Node.js v20.11.1 + Express.js 5 + Vitest 2.1.9 + Fetch API | Bổ trợ: Postman Collection / Newman"
    )
    r_sub.font.name = "Times New Roman"
    r_sub.font.size = Pt(10.8)
    r_sub.font.italic = True
    r_sub.font.color.rgb = RGBColor(100, 116, 139)

    # =========================================================================
    # MỤC 1: TỔNG QUAN PHẠM VI & CÔNG CỤ KIỂM THỬ
    # =========================================================================
    add_styled_heading("1. TỔNG QUAN PHẠM VI KẾ THỪA TỪ NỘI DUNG 2 & CÔNG CỤ LỰA CHỌN", 1, (2, 132, 199))
    add_body_p(
        "Từ 3 nhóm chức năng với 7 API Endpoints đã phân tích và thiết kế ở Nội dung 1 & 2, nhóm tiến hành xây dựng "
        "hệ thống kịch bản kiểm thử tự động bao phủ toàn bộ các luồng xử lý, ràng buộc dữ liệu đầu vào, xác thực JWT "
        "và phân quyền người dùng/quản trị viên."
    )

    scope_rows = [
        ("Chức năng 1: Đăng nhập khách hàng", "POST /api/auth/login", "server/routes/auth.js", "10 ca", "9 req (+6 DD)"),
        ("Chức năng 2: DS & Chi tiết sản phẩm", "GET /api/products\nGET /api/products/:id", "server/routes/products.js", "7 ca", "6 req"),
        ("Chức năng 3: Admin Auth & CRUD SP", "POST /api/admin/login\nPOST/PUT/DELETE /api/admin/products", "server/routes/admin.js\nserver/middleware/auth.js", "13 ca", "16 req"),
        ("Chuỗi nghiệp vụ liên tiếp", "7 bước CRUD Admin ⟷ Public API", "Toàn luồng /api/admin/* & /api/products/*", "7 bước", "(Trong CRUD)"),
        ("TỔNG CỘNG", "7 API Endpoints", "—", "37 test cases", "31 req + 6 DD"),
    ]
    add_styled_table(
        ["Nhóm chức năng", "Method & Endpoint", "File xử lý backend", "Vitest", "Postman"],
        scope_rows,
        col_widths=[1.7, 1.9, 1.6, 0.8, 0.8],
        center_cols=[3, 4],
    )

    add_body_p(
        "Vitest 2.1.9 kết hợp Fetch API trên môi trường Node.js v20.11.1 — chạy đồng bộ với mã nguồn Express.js 5 "
        "dạng ESM của dự án, hỗ trợ assertion phong phú, chạy tự động và xuất báo cáo đa định dạng (JSON, Markdown, HTML).",
        bold_prefix="• Công cụ kiểm thử chính: ",
    )
    add_body_p(
        "Postman Collection (YAML Workspace và JSON v2.1) kèm Environment & Data file hỗ trợ chạy qua Postman Desktop hoặc Newman CLI.",
        bold_prefix="• Công cụ bổ trợ: ",
    )

    # =========================================================================
    # MỤC 2: TỔ CHỨC MÃ NGUỒN, HÀM DÙNG CHUNG & DỮ LIỆU KIỂM THỬ
    # =========================================================================
    add_styled_heading("2. TỔ CHỨC MÃ NGUỒN, HÀM DÙNG CHUNG & DỮ LIỆU KIỂM THỬ", 1, (2, 132, 199))
    add_code_block(
        "shop/\n"
        "├── src/test/api/\n"
        "│   ├── testData.json                  # Dữ liệu đầu vào & kỳ vọng tách riêng khỏi code test\n"
        "│   ├── helpers.js                     # Hàm tái sử dụng: apiRequest, getAuthToken, getAdminToken, expectErrorResponse\n"
        "│   ├── login.api.test.js              # Chức năng 1: Đăng nhập khách hàng (4 ca cơ bản + 6 ca Data-driven)\n"
        "│   ├── products.api.test.js           # Chức năng 2: DS & Chi tiết sản phẩm (3 ca cơ bản + 4 ca Data-driven)\n"
        "│   ├── admin.api.test.js              # Chức năng 3: Admin Login, RBAC & CRUD sản phẩm (13 ca)\n"
        "│   └── businessFlow.api.test.js       # Chuỗi nghiệp vụ 7 bước liên tiếp\n"
        "├── scripts/\n"
        "│   ├── testServerRunner.js            # Helper bật server kiểm thử cô lập & sao lưu/khôi phục catalog.json\n"
        "│   ├── runAutomatedTests.js           # Runner Vitest: Chạy 37 ca → Xuất JSON/MD/HTML\n"
        "│   └── runPostmanTests.js             # Runner Newman: Chạy 2 bộ Postman Collection → Xuất báo cáo HTML/JSON/MD\n"
        "├── reports/\n"
        "│   ├── api-test-report.json           # Kết quả chi tiết Vitest dạng JSON\n"
        "│   ├── api-test-report.md             # Báo cáo Markdown tổng hợp + bảng từng ca\n"
        "│   ├── html/index.html                # Báo cáo HTML trực quan Vitest\n"
        "│   └── newman/                        # Báo cáo HTML/JSON/MD do Newman CLI xuất tự động\n"
        "└── postman/\n"
        "    ├── NOIR_ATELIER_API_Tests.postman_collection.json         # Collection chính (31 requests)\n"
        "    ├── NOIR_ATELIER_Login_DataDriven.postman_collection.json  # Collection Data-driven (pm.iterationData)\n"
        "    ├── NOIR_ATELIER_Localhost.postman_environment.json        # Environment JSON cho Newman\n"
        "    └── login-datadriven.json                                  # Dữ liệu JSON 6 vòng lặp"
    )

    add_styled_heading("2.1. Chi tiết tổ chức dữ liệu kiểm thử tách riêng (src/test/api/testData.json)", 2)
    add_body_p(
        "Toàn bộ tài khoản mẫu, payload tạo/cập nhật sản phẩm, mã sản phẩm hợp lệ/sai, và thông báo kỳ vọng "
        "(expectedStatus, expectedSuccess, expectedMessageContains) được tách vào file JSON riêng, không viết cứng trong code test:"
    )
    add_code_block(
        '{\n'
        '  "login": {\n'
        '    "validCredentials": { "input": { "email": "khachhang@noir.vn", "password": "123456" }, "expectedStatus": 200, "expectedSuccess": true },\n'
        '    "datadriven": [\n'
        '      { "id": "DD-L01", "description": "Đăng nhập thành công với tài khoản khách hàng", "input": { "email": "khachhang@noir.vn", "password": "123456" }, "expectedStatus": 200, "expectedSuccess": true, "expectedMessageContains": "Đăng nhập thành công" },\n'
        '      { "id": "DD-L02", "description": "Sai mật khẩu", "input": { "email": "khachhang@noir.vn", "password": "WrongPass!" }, "expectedStatus": 400, "expectedSuccess": false, "expectedMessageContains": "Mật khẩu không chính xác" },\n'
        '      ...\n'
        '    ]\n'
        '  },\n'
        '  "products": { "validProductId": "sp-01", "datadriven": [ "DD-P01 (sp-01)", "DD-P02 (sp-02)", "DD-P03 (sp-08)", "DD-P04 (404)" ] },\n'
        '  "adminProducts": { "validProduct": {...}, "invalidPayloads": [ "TC-A02 (thiếu tên)", "TC-A02b (thiếu giá)", "TC-A02c (rỗng)" ] }\n'
        '}'
    )

    add_styled_heading("2.2. Các hàm tái sử dụng trong thư viện helpers (src/test/api/helpers.js)", 2)
    add_code_block(
        "export async function apiRequest(method, path, options = {}) {\n"
        "  const { body, token } = options;\n"
        "  const headers = { 'Content-Type': 'application/json' };\n"
        "  if (token) headers['Authorization'] = `Bearer ${token}`;\n"
        "  const response = await fetch(`${BASE_URL}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });\n"
        "  return { status: response.status, data: await response.json() };\n"
        "}\n\n"
        "export function expectErrorResponse(result, expectedStatus, expectedMessageSubstring) {\n"
        "  expect(result.status).toBe(expectedStatus);\n"
        "  expect(result.data.success).toBe(false);\n"
        "  expect(result.data.token).toBeUndefined();\n"
        "  if (expectedMessageSubstring) expect(result.data.message).toContain(expectedMessageSubstring);\n"
        "}"
    )

    add_screenshot_placeholder(
        "Hình 1: Cấu trúc thư mục mã nguồn kiểm thử & file dữ liệu testData.json trong trình soạn thảo",
        "Mở cây thư mục src/test/api/, scripts/runAutomatedTests.js và nội dung testData.json trong VS Code để chụp.",
    )

    # =========================================================================
    # MỤC 3: CHI TIẾT 37 KỊCH BẢN KIỂM THỬ & ASSERTION
    # =========================================================================
    add_styled_heading("3. CHI TIẾT 37 KỊCH BẢN KIỂM THỬ TỰ ĐỘNG & ASSERTION", 1, (2, 132, 199))
    add_body_p(
        "Mỗi kịch bản đều kiểm tra chặt chẽ mã trạng thái HTTP, cấu trúc JSON trả về, ràng buộc nghiệp vụ, kiểm soát "
        "phân quyền (RBAC) và bảo mật dữ liệu (không lộ password / otpHash). Thời gian chạy (ms) dưới đây được trích "
        "từ báo cáo thực tế reports/api-test-report.md."
    )

    # 3.1 Login
    add_styled_heading("3.1. Chức năng 1: Đăng nhập khách hàng — POST /api/auth/login (10 ca)", 2)
    login_rows = [
        ("TC-L01", "Đăng nhập hợp lệ", "Thành công", "khachhang@noir.vn / 123456", "Status 200, success: true, token > 10 ký tự, không lộ password/otpHash", "162ms", "PASS"),
        ("TC-L02", "Sai mật khẩu", "Thất bại", "khachhang@noir.vn / SaiMatKhau999!!", "Status 400, success: false, không có token, \"Mật khẩu không chính xác\"", "121ms", "PASS"),
        ("TC-L03", "Email không tồn tại", "Thất bại", "email_khong_ton_tai_xyz_999@noir.vn", "Status 404, success: false, \"không tồn tại\"", "4ms", "PASS"),
        ("TC-L04", "Body rỗng", "Thất bại", "{}", "Status 400, success: false, \"Vui lòng nhập đầy đủ\"", "4ms", "PASS"),
        ("DD-L01", "[Data-driven] Tài khoản hợp lệ", "Thành công", "testData.json → datadriven[0]", "Status 200, success: true, có token, user.email khớp, không lộ password", "109ms", "PASS"),
        ("DD-L02", "[Data-driven] Sai mật khẩu", "Thất bại", "testData.json → datadriven[1]", "Status 400, success: false, \"Mật khẩu không chính xác\"", "97ms", "PASS"),
        ("DD-L03", "[Data-driven] Email không tồn tại", "Thất bại", "testData.json → datadriven[2]", "Status 404, success: false, \"không tồn tại\"", "4ms", "PASS"),
        ("DD-L04", "[Data-driven] Thiếu email", "Thất bại", "testData.json → datadriven[3]", "Status 400, success: false, \"Vui lòng nhập đầy đủ\"", "3ms", "PASS"),
        ("DD-L05", "[Data-driven] Thiếu mật khẩu", "Thất bại", "testData.json → datadriven[4]", "Status 400, success: false, \"Vui lòng nhập đầy đủ\"", "4ms", "PASS"),
        ("DD-L06", "[Data-driven] Body rỗng hoàn toàn", "Thất bại", "testData.json → datadriven[5]", "Status 400, success: false, \"Vui lòng nhập đầy đủ\"", "4ms", "PASS"),
    ]
    add_styled_table(
        ["Mã TC", "Tên kịch bản", "Loại", "Input", "Assertion kiểm tra", "Thời gian", "KQ"],
        login_rows,
        col_widths=[0.6, 1.35, 0.7, 1.2, 1.85, 0.55, 0.55],
        center_cols=[0, 2, 5, 6],
    )

    # 3.2 Products
    add_styled_heading("3.2. Chức năng 2: Lấy DS & Chi tiết sản phẩm — GET /api/products (7 ca)", 2)
    prod_rows = [
        ("TC-P01", "Lấy tất cả sản phẩm", "Thành công", "GET /api/products", "Status 200, success: true, products là Array có độ dài > 0", "70ms", "PASS"),
        ("TC-P02", "Lấy SP theo ID hợp lệ", "Thành công", "GET /api/products/sp-01", "Status 200, đủ trường id, name, category, price > 0, description", "7ms", "PASS"),
        ("TC-P03", "ID không tồn tại", "Thất bại", "GET /api/products/sp-khong-ton-tai-xyz-999", "Status 404, success: false, \"Không tìm thấy sản phẩm\"", "5ms", "PASS"),
        ("DD-P01", "[Data-driven] Lấy SP sp-01", "Thành công", "testData.json → sp-01", "Status 200, success: true, đủ các trường bắt buộc", "5ms", "PASS"),
        ("DD-P02", "[Data-driven] Lấy SP sp-02", "Thành công", "testData.json → sp-02", "Status 200, success: true, đủ các trường bắt buộc", "5ms", "PASS"),
        ("DD-P03", "[Data-driven] Lấy SP sp-08", "Thành công", "testData.json → sp-08", "Status 200, success: true, đủ các trường bắt buộc", "6ms", "PASS"),
        ("DD-P04", "[Data-driven] Mã SP không tồn tại", "Thất bại", "testData.json → sp-khong-ton-tai-dd-999", "Status 404, success: false, \"Không tìm thấy sản phẩm\"", "4ms", "PASS"),
    ]
    add_styled_table(
        ["Mã TC", "Tên kịch bản", "Loại", "Input", "Assertion kiểm tra", "Thời gian", "KQ"],
        prod_rows,
        col_widths=[0.6, 1.35, 0.7, 1.3, 1.75, 0.55, 0.55],
        center_cols=[0, 2, 5, 6],
    )

    # 3.3 Admin CRUD
    add_styled_heading("3.3. Chức năng 3: Đăng nhập Admin & CRUD sản phẩm — /api/admin/* (13 ca)", 2)
    admin_rows = [
        ("TC-A00a", "Đăng nhập Admin hợp lệ", "Thành công", "POST /api/admin/login (admin@noir.vn)", "Status 200, có token, role === 'admin', không lộ password", "111ms", "PASS"),
        ("TC-A00b", "Khách vào cổng Admin", "Thất bại", "POST /api/admin/login (khachhang@noir.vn)", "Status 403, success: false, code === 'NOT_ADMIN'", "133ms", "PASS"),
        ("TC-A00c", "Admin sai mật khẩu", "Thất bại", "POST /api/admin/login (pass sai)", "Status 400, success: false, \"Mật khẩu không chính xác\"", "135ms", "PASS"),
        ("TC-A01", "Thêm SP có token admin", "Thành công", "POST + adminToken + validProduct", "Status 201, có product.id, đúng name & price", "14ms", "PASS"),
        ("TC-A02", "[Data-driven] Thêm SP thiếu tên", "Thất bại", "POST + adminToken + {price: 350000}", "Status 400, success: false, \"Thiếu tên hoặc giá sản phẩm\"", "15ms", "PASS"),
        ("TC-A02b", "[Data-driven] Thêm SP thiếu giá", "Thất bại", "POST + adminToken + {name: \"...\"}", "Status 400, success: false, \"Thiếu tên hoặc giá sản phẩm\"", "10ms", "PASS"),
        ("TC-A02c", "[Data-driven] Thêm SP body rỗng", "Thất bại", "POST + adminToken + {}", "Status 400, success: false, \"Thiếu tên hoặc giá sản phẩm\"", "11ms", "PASS"),
        ("TC-A03", "Thêm SP không gửi token", "Thất bại", "POST không có header Authorization", "Status 401, success: false, \"Chưa đăng nhập\"", "7ms", "PASS"),
        ("TC-A04", "Thêm SP bằng token khách", "Thất bại", "POST + customerToken (audience customer)", "Status 401, success: false, \"Token không hợp lệ hoặc không đúng cổng\"", "7ms", "PASS"),
        ("TC-A05", "Cập nhật sản phẩm", "Thành công", "PUT /api/admin/products/:id + adminToken", "Status 200, product.name & price cập nhật đúng", "9ms", "PASS"),
        ("TC-A05b", "Cập nhật SP không tồn tại", "Thất bại", "PUT /api/admin/products/sp-khong-ton-tai...", "Status 404, success: false, \"Không tìm thấy sản phẩm\"", "11ms", "PASS"),
        ("TC-A06", "Xóa SP không tồn tại", "Thất bại", "DELETE /api/admin/products/sp-khong-ton-tai...", "Status 404, success: false, \"Không tìm thấy sản phẩm\"", "7ms", "PASS"),
        ("TC-A07", "Xóa SP tạo bởi TC-A01", "Thành công", "DELETE /api/admin/products/:id + adminToken", "createdProductId defined, Status 200, success: true", "10ms", "PASS"),
    ]
    add_styled_table(
        ["Mã TC", "Tên kịch bản", "Loại", "Input & Auth", "Assertion kiểm tra", "Thời gian", "KQ"],
        admin_rows,
        col_widths=[0.6, 1.3, 0.7, 1.3, 1.8, 0.55, 0.55],
        center_cols=[0, 2, 5, 6],
    )

    # 3.4 Business Flow
    add_styled_heading("3.4. Chuỗi nghiệp vụ liên tiếp — Admin CRUD → Xác nhận qua API công khai (7 bước)", 2)
    flow_rows = [
        ("Bước 1", "Admin đăng nhập lấy token", "POST /api/admin/login", "Status 200, token > 10 ký tự, role === 'admin'", "152ms", "PASS"),
        ("Bước 2", "Admin thêm sản phẩm mới", "POST /api/admin/products", "Status 201, sinh newProductId", "10ms", "PASS"),
        ("Bước 3", "Kiểm tra SP xuất hiện công khai", "GET /api/products & /:id", "SP nằm trong mảng products, price: 599000", "21ms", "PASS"),
        ("Bước 4", "Admin cập nhật giá sản phẩm", "PUT /api/admin/products/:id", "Status 200, price: 699000", "8ms", "PASS"),
        ("Bước 5", "Khách hàng xem lại giá mới", "GET /api/products/:id", "Status 200, price: 699000", "15ms", "PASS"),
        ("Bước 6", "Admin xóa sản phẩm", "DELETE /api/admin/products/:id", "Status 200, success: true", "6ms", "PASS"),
        ("Bước 7", "Xác nhận SP không còn tồn tại", "GET /api/products/:id", "newProductId defined, Status 404, \"Không tìm thấy sản phẩm\"", "9ms", "PASS"),
    ]
    add_styled_table(
        ["Bước", "Mô tả nghiệp vụ", "Endpoint", "Assertion kiểm tra", "Thời gian", "KQ"],
        flow_rows,
        col_widths=[0.6, 1.55, 1.5, 2.05, 0.55, 0.55],
        center_cols=[0, 4, 5],
    )

    add_styled_heading("3.5. Bộ sưu tập Postman Workspace & Newman CLI (31 requests + 6 Data-driven iterations)", 2)
    add_body_p(
        "Song song với mã nguồn Vitest, dự án có 2 bộ Postman Collection hoàn chỉnh (cả YAML Workspace lẫn JSON v2.1 "
        "trong thư mục postman/): (1) Bộ chính gồm 31 requests (69 assertions) bao phủ 3 chức năng và kiểm tra JWT 3 phần, "
        "dữ liệu biên, phân quyền CRUD & Verify Deleted 404; (2) Bộ Data-driven Login sử dụng pm.iterationData đọc 6 bộ "
        "dữ liệu từ postman/login-datadriven.json (12 assertions) để chạy lặp trên Collection Runner hoặc Newman CLI."
    )

    # =========================================================================
    # MỤC 4: NỘI DUNG NÂNG CAO & QUY TRÌNH TỰ ĐỘNG HÓA
    # =========================================================================
    add_styled_heading("4. NỘI DUNG NÂNG CAO & QUY TRÌNH TỰ ĐỘNG HÓA THỰC THI", 1, (2, 132, 199))
    add_body_p("Triển khai cho cả 3 nhóm: Login (6 bộ dữ liệu), tra cứu sản phẩm (4 bộ dữ liệu) và Admin validation (3 bộ payload lỗi), đọc hoàn toàn từ testData.json; kèm postman/login-datadriven.json cho Newman.", bold_prefix="1. Data-driven Testing: ")
    add_body_p("Tách riêng apiRequest(), getAuthToken(), getAdminToken() và expectErrorResponse() trong helpers.js để loại bỏ trùng lặp ở 4 file test.", bold_prefix="2. Tái sử dụng hàm kiểm thử: ")
    add_body_p("Nối 7 bước API liên hoàn trong businessFlow.api.test.js, truyền state qua biến adminToken và newProductId, đối chiếu chéo từ thao tác Admin sang API công khai.", bold_prefix="3. Chuỗi nghiệp vụ nhiều API liên tiếp: ")
    add_body_p("Script scripts/runAutomatedTests.js thực hiện tuần tự 7 bước tự động:", bold_prefix="4. Tự động hóa toàn trình thực thi & xuất báo cáo: ")
    add_code_block(
        "[1] Chọn cổng trống ưu tiên 5055 (getAvailablePort) → Không đụng server 5000 đang chạy\n"
        "[2] Sao lưu server/data/catalog.json trước khi test\n"
        "[3] Spawn server/server.js với DISABLE_MONGODB=true (dùng users.json nội bộ)\n"
        "[4] Dò GET /api/health tới khi server sẵn sàng + bắt sự kiện exit sớm nếu lỗi\n"
        "[5] Chạy Vitest (--no-file-parallelism) truyền TEST_BASE_URL=http://127.0.0.1:5055\n"
        "[6] Xuất đồng thời 3 báo cáo: api-test-report.json, api-test-report.md và reports/html/index.html\n"
        "[7] Tắt server kiểm thử và khôi phục nguyên trạng catalog.json (0 dữ liệu rác)"
    )

    # =========================================================================
    # MỤC 5: HƯỚNG DẪN CẤU HÌNH VÀ THỰC THI
    # =========================================================================
    add_styled_heading("5. HƯỚNG DẪN CẤU HÌNH VÀ THỰC THI", 1, (2, 132, 199))
    add_body_p("Cài đặt dependencies bằng lệnh npm install (Node.js >= 18) và đảm bảo có file .env chứa biến bắt buộc JWT_SECRET (sao chép từ .env.example nếu chưa có).", bold_prefix="• Điều kiện tiên quyết: ")
    add_body_p("Chạy 1 lệnh duy nhất tại thư mục gốc e:\\shop:", bold_prefix="• Cách 1 — Chạy tự động hoàn toàn (Khuyến nghị): ")
    add_code_block("npm run test:api:auto")
    add_body_p("Xem báo cáo HTML trực quan trên trình duyệt bằng lệnh:", bold_prefix="• Mở báo cáo HTML sau khi chạy: ")
    add_code_block("npx vite preview --outDir reports/html")
    add_body_p("Chạy tự động toàn bộ cả 2 bộ Postman Collection bằng Newman CLI (tự bật server cổng 5056, xuất báo cáo tại reports/newman/):", bold_prefix="• Cách 2 — Chạy tự động Postman bằng Newman CLI: ")
    add_code_block("npm run test:postman")
    add_body_p("Bật server Mock DB ($env:DISABLE_MONGODB='true'; node server/server.js ở PowerShell hoặc DISABLE_MONGODB=true node server/server.js ở Bash/macOS), chọn Environment NOIR ATELIER Localhost trên Postman Desktop: chạy Collection chính (31 requests) hoặc chạy Data-driven Login kèm file dữ liệu postman/login-datadriven.json (6 vòng lặp).", bold_prefix="• Cách 3 — Chạy trực tiếp trên Postman Desktop UI / Vitest thủ công: ")

    # =========================================================================
    # MỤC 6: KẾT QUẢ CHẠY KIỂM THỬ & BÁO CÁO TỔNG HỢP
    # =========================================================================
    add_styled_heading("6. KẾT QUẢ CHẠY KIỂM THỬ & BÁO CÁO TỔNG HỢP PASS / FAIL / LỖI", 1, (2, 132, 199))

    summary_rows = [
        ("src/test/api/admin.api.test.js", "13", "13", "0", "0", "PASS"),
        ("src/test/api/businessFlow.api.test.js", "7", "7", "0", "0", "PASS"),
        ("src/test/api/login.api.test.js", "10", "10", "0", "0", "PASS"),
        ("src/test/api/products.api.test.js", "7", "7", "0", "0", "PASS"),
        ("TỔNG CỘNG (4 Files)", "37", "37 (100%)", "0", "0", "PASS"),
    ]
    add_styled_table(
        ["File kiểm thử", "Tổng số TC", "Thành công", "Thất bại", "Lỗi phát sinh", "Trạng thái"],
        summary_rows,
        col_widths=[2.3, 0.85, 1.05, 0.85, 1.0, 0.75],
        center_cols=[1, 2, 3, 4, 5],
    )

    add_body_p("Vitest: 37/37 PASS (0 Failed, 3.14s). Postman/Newman (npm run test:postman): 31/31 requests (69 assertions) + 6/6 Data-driven iterations (12 assertions) = 81/81 assertions PASS, 0 Failed. File dữ liệu server/data/catalog.json được khôi phục sạch hoàn toàn.", bold_prefix="• Tổng hợp lỗi phát sinh & kết quả Newman: ")
    add_body_p("Trích đoạn log terminal thực tế khi thực thi node scripts/runAutomatedTests.js:", bold_prefix="• Kết quả chạy thực tế trên Terminal: ")
    add_code_block(
        "===========================================================\n"
        "🚀 KHỞI ĐỘNG HỆ THỐNG KIỂM THỬ TỰ ĐỘNG NOIR ATELIER\n"
        "===========================================================\n"
        "1. Đang khởi chạy Server Backend kiểm thử tại http://127.0.0.1:5055 (Mock DB File)...\n"
        "✅ Server Backend đã sẵn sàng tại http://127.0.0.1:5055\n"
        "2. Bắt đầu thực thi kịch bản kiểm thử tự động (Vitest)...\n"
        "...\n"
        " Test Files  4 passed (4)\n"
        "      Tests  37 passed (37)\n"
        "   Start at  15:36:56\n"
        "   Duration  12.32s (transform 153ms, setup 8.11s, collect 473ms, tests 2.12s, environment 2ms, prepare 823ms)\n"
        "\n"
        "JSON report written to E:/shop/reports/api-test-report.json\n"
        " HTML  Report is generated\n"
        "       You can run npx vite preview --outDir reports/html to see the test results.\n"
        "3. Đã hoàn tất kiểm thử. Mã kết thúc: 0\n"
        "4. Đã xuất báo cáo JSON: E:\\shop\\reports\\api-test-report.json\n"
        "5. Đã xuất báo cáo Markdown: E:\\shop\\reports\\api-test-report.md\n"
        "6. Đã xuất báo cáo HTML: E:\\shop\\reports\\html\\index.html\n"
        "7. Đang tắt server kiểm thử và khôi phục dữ liệu catalog.json..."
    )

    # =========================================================================
    # MỤC 7: MINH CHỨNG HÌNH ẢNH THỰC THI (CHỪA TRỐNG ĐỂ DÁN ẢNH)
    # =========================================================================
    add_styled_heading("7. MINH CHỨNG HÌNH ẢNH THỰC THI (CHỪA TRỐNG ĐỂ DÁN ẢNH)", 1, (2, 132, 199))
    add_body_p("Bạn chụp và dán trực tiếp ảnh chụp màn hình tương ứng vào các khung nét đứt bên dưới:")

    add_screenshot_placeholder(
        "Hình 2: Kết quả thực thi kiểm thử tự động trên Terminal (npm run test:api:auto)",
        "Chạy npm run test:api:auto tại e:\\shop → chụp toàn màn hình terminal hiển thị Test Files 4 passed (4) và Tests 37 passed (37).",
    )
    add_screenshot_placeholder(
        "Hình 3: Nội dung báo cáo tự động xuất ra (reports/api-test-report.md / .json)",
        "Mở file reports/api-test-report.md ở chế độ xem trước (Preview) trong VS Code để chụp bảng tổng hợp & danh sách 37 test case PASS.",
    )
    add_screenshot_placeholder(
        "Hình 4: Báo cáo kiểm thử HTML trực quan trên trình duyệt (reports/html/index.html)",
        "Chạy npx vite preview --outDir reports/html → mở URL trên trình duyệt và chụp màn hình kết quả Vitest HTML Report.",
    )
    add_screenshot_placeholder(
        "Hình 5: Kết quả chạy trên Postman Collection Runner / Newman (Tùy chọn bổ trợ)",
        "Bật server Mock DB ($env:DISABLE_MONGODB='true'; node server/server.js) → chạy Collection trên Postman và chụp tab Test Results (PASS).",
    )

    doc.save(output_path)
    print("Generated:", os.path.abspath(output_path))


if __name__ == "__main__":
    create_report()
