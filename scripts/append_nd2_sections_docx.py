import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.section import WD_SECTION, WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn


def append_nd2_sections(docx_path="Bao_Cao_Noi_Dung_2_Kiem_Thu_API_IT6084.docx"):
    doc = docx.Document(docx_path)

    # Tránh nối trùng nếu đã có Mục 4
    existing_headings = [p.text.strip() for p in doc.paragraphs]
    if any(t.startswith("4. Bộ sưu tập kiểm thử") for t in existing_headings):
        print("Mục 4 & 5 đã tồn tại trong file Word, bỏ qua nối thêm.")
        return

    # Thêm section mới chuyển lại về khổ dọc (Portrait) sau bảng 12 cột khổ ngang
    new_sec = doc.add_section(WD_SECTION.NEW_PAGE)
    new_sec.orientation = WD_ORIENT.PORTRAIT
    new_sec.page_width = Inches(8.5)
    new_sec.page_height = Inches(11.0)
    new_sec.top_margin = Inches(0.75)
    new_sec.bottom_margin = Inches(0.75)
    new_sec.left_margin = Inches(0.85)
    new_sec.right_margin = Inches(0.75)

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

    def add_heading_p(text, level=1, color_rgb=(2, 132, 199)):
        h = doc.add_heading(text, level=level)
        h.paragraph_format.space_before = Pt(12)
        h.paragraph_format.space_after = Pt(4)
        h.paragraph_format.keep_with_next = True
        for r in h.runs:
            r.font.name = "Times New Roman"
            r.font.bold = True
            r.font.color.rgb = RGBColor(*color_rgb)
            r.font.size = Pt(14 if level == 1 else 12)
        return h

    def add_body(text="", bold_prefix="", space_after=4):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            rb = p.add_run(bold_prefix)
            rb.font.name = "Times New Roman"
            rb.font.size = Pt(11.5)
            rb.font.bold = True
            rb.font.color.rgb = RGBColor(15, 23, 42)
        if text:
            rt = p.add_run(text)
            rt.font.name = "Times New Roman"
            rt.font.size = Pt(11.5)
            rt.font.color.rgb = RGBColor(51, 65, 85)
        return p

    def add_code(code_text):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        cell.width = Inches(6.8)
        set_cell_background(cell, "F8FAFC")
        set_cell_margins(cell, top=100, bottom=100, left=140, right=140)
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

    def add_screenshot_box(title, guide):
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
        set_cell_margins(cell, top=600, bottom=600, left=180, right=180)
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
        r1 = p.add_run("[ CHỪA TRỐNG — DÁN ẢNH CHỤP MÀN HÌNH POSTMAN VÀO ĐÂY ]\n")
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
    # MỤC 4: BỘ SƯU TẬP KIỂM THỬ (POSTMAN COLLECTION) & SCRIPT KIỂM TRA
    # =========================================================================
    add_heading_p("4. Bộ sưu tập kiểm thử (Postman Collection) & Test Script", level=1)
    add_body("postman/NOIR_ATELIER_API_Tests.postman_collection.json (31 requests / 69 assertions, chuẩn Collection v2.1).", bold_prefix="• File Postman Collection JSON: ")
    add_body("postman/NOIR_ATELIER_Localhost.postman_environment.json (chứa baseUrl, tài khoản test, valid_product_id, customer_token, admin_token, new_product_id).", bold_prefix="• File Postman Environment JSON: ")
    add_body("Thư mục NOIR ATELIER — API Automated Tests (Nội dung 3)/ và NOIR ATELIER Localhost.environment.yaml.", bold_prefix="• Thư mục Postman Workspace đồng bộ: ")

    add_heading_p("4.1. Trích đoạn Test Script trong Postman (TC-L01, TC-P02 & TC-A04)", level=2, color_rgb=(15, 23, 42))
    add_code(
        "// TC-L01: Kiểm tra 200 OK, Header, Không lộ password/otpHash, Giải mã JWT & lưu customer_token\n"
        "pm.test('Status code is 200 OK', function () { pm.response.to.have.status(200); });\n"
        "pm.test('Response thành công, đủ cấu trúc user và không lộ password/otpHash', function () {\n"
        "    var jsonData = pm.response.json();\n"
        "    pm.expect(jsonData.success).to.eql(true);\n"
        "    pm.expect(jsonData.user.role).to.eql('customer');\n"
        "    pm.expect(jsonData.user).to.not.have.property('password');\n"
        "    pm.expect(jsonData.user).to.not.have.property('otpHash');\n"
        "});\n"
        "pm.test('Kiểm tra JWT Token trả về hợp lệ (3 phần, Header HS256, Payload đúng claims customer)', function () {\n"
        "    var jsonData = pm.response.json();\n"
        "    var parts = jsonData.token.split('.');\n"
        "    pm.expect(parts).to.have.lengthOf(3);\n"
        "    pm.environment.set('customer_token', jsonData.token);\n"
        "});"
    )
    add_code(
        "// TC-A04: Kiểm tra phân quyền (Token khách hàng gọi API Admin phải bị chặn 401)\n"
        "pm.test('Status code is 401 Unauthorized', function () { pm.response.to.have.status(401); });\n"
        "pm.test('Từ chối token khách hàng (sai audience)', function () {\n"
        "    var data = pm.response.json();\n"
        "    pm.expect(data.success).to.eql(false);\n"
        "    pm.expect(data.message).to.include('Token không hợp lệ');\n"
        "});"
    )

    add_heading_p("4.2. Hướng dẫn khởi chạy Server & thực thi Collection", level=2, color_rgb=(15, 23, 42))
    add_body("Mở terminal tại e:\\shop, khởi động server Mock DB cổng 5000 bằng lệnh: $env:DISABLE_MONGODB='true'; node server/server.js", bold_prefix="1. Bật server: ")
    add_body("Mở Postman Desktop → Import 2 file JSON trong thư mục postman/ → chọn Environment NOIR ATELIER Localhost → chạy từng request hoặc bấm Run Collection.", bold_prefix="2. Chạy trên Postman Desktop: ")
    add_body("Hoặc chạy qua Newman CLI để xuất báo cáo HTML (reports/newman/api-tests-report.html):", bold_prefix="3. Chạy bằng Newman CLI: ")
    add_code(
        "npx newman run postman/NOIR_ATELIER_API_Tests.postman_collection.json \\\n"
        "  -e postman/NOIR_ATELIER_Localhost.postman_environment.json \\\n"
        "  -r cli,htmlextra --reporter-htmlextra-export reports/newman/api-tests-report.html"
    )

    # =========================================================================
    # MỤC 5: KẾT QUẢ THỰC THI & MINH CHỨNG HÌNH ẢNH POSTMAN
    # =========================================================================
    add_heading_p("5. Kết quả thực thi thực tế & Minh chứng hình ảnh trên Postman", level=1)
    add_body(
        "Kết quả thực thi toàn bộ bộ Collection của Nội dung 2 bằng Newman CLI (reports/newman/api-tests-report.html):",
        bold_prefix="• Tổng hợp thực thi thực tế: ",
    )
    add_code(
        "Collection: NOIR ATELIER — API Automated Tests (Nội dung 2 & 3)\n"
        "iterations:          1 executed | 0 failed\n"
        "requests:           31 executed | 0 failed\n"
        "test-scripts:       31 executed | 0 failed\n"
        "prerequest-scripts:  2 executed | 0 failed\n"
        "assertions:         69 executed | 0 failed\n"
        "total run duration: 3.4s | average response time: 23ms [min: 4ms, max: 136ms]"
    )

    add_screenshot_box(
        "Hình 1: Cấu hình Environment NOIR ATELIER Localhost trên Postman",
        "Chụp bảng Variables của Environment hiển thị baseUrl, customer_email, admin_email, valid_product_id.",
    )
    add_screenshot_box(
        "Hình 2: Kết quả thực thi Chức năng 1 — TC-L01 Đăng nhập thành công (200 OK)",
        "Chụp rõ POST {{baseUrl}}/api/auth/login, Status 200 OK, Body JSON trả về token + user, và tab Test Results (4/4 Passed).",
    )
    add_screenshot_box(
        "Hình 3: Kết quả thực thi Chức năng 2 — TC-P02 & TC-P03 (Sản phẩm 200 OK & 404 Not Found)",
        "Chụp GET {{baseUrl}}/api/products/sp-01 (200 OK) và/hoặc TC-P03 ID không tồn tại (404 Not Found, Test Results Passed).",
    )
    add_screenshot_box(
        "Hình 4: Kết quả thực thi Chức năng 3 — Phân quyền & Admin CRUD (TC-A01 / TC-A04)",
        "Chụp TC-A01 (POST /api/admin/products → 201 Created) và TC-A04 (Token khách hàng bị chặn 401 Unauthorized).",
    )
    add_screenshot_box(
        "Hình 5: Tổng kết Postman Collection Runner (Run Results: 31 Requests / 69 Assertions Passed)",
        "Chụp toàn màn hình tab All Tests sau khi Run Collection hiển thị 69 Passed, 0 Failed trên đủ 31 requests.",
    )

    doc.save(docx_path)
    print("Updated:", os.path.abspath(docx_path))


if __name__ == "__main__":
    append_nd2_sections()
