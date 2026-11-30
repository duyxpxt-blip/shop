export const CATEGORIES = [
  {
    id: 'ao-xuan-he',
    name: 'Áo Xuân Hè',
    slug: 'ao-xuan-he',
    subcategories: [
      { id: 'ao-phong', name: 'Áo phông', slug: 'ao-phong' },
      { id: 'ao-polo', name: 'Áo polo', slug: 'ao-polo' },
      { id: 'ao-so-mi-ngan-tay', name: 'Áo sơ mi ngắn tay', slug: 'ao-so-mi-ngan-tay' },
      { id: 'bo-the-thao-he', name: 'Bộ thể thao hè', slug: 'bo-the-thao-he' },
      { id: 'ao-tank-top', name: 'Áo tank top', slug: 'ao-tank-top' },
      { id: 'ao-so-mi-dai-tay', name: 'Áo sơ mi dài tay', slug: 'ao-so-mi-dai-tay' },
      { id: 'ao-khoac', name: 'Áo khoác / Blazer', slug: 'ao-khoac' },
    ]
  },
  {
    id: 'quan',
    name: 'Quần',
    slug: 'quan',
    subcategories: [
      { id: 'quan-tay', name: 'Quần tây / Quần âu', slug: 'quan-tay' },
      { id: 'quan-khaki', name: 'Quần khaki', slug: 'quan-khaki' },
      { id: 'quan-short', name: 'Quần short', slug: 'quan-short' },
      { id: 'quan-jeans', name: 'Quần jeans', slug: 'quan-jeans' },
      { id: 'quan-jogger', name: 'Quần jogger', slug: 'quan-jogger' },
    ]
  },
  {
    id: 'phu-kien',
    name: 'Phụ Kiện',
    slug: 'phu-kien',
    subcategories: [
      { id: 'tui-balo', name: 'Túi/Balo', slug: 'tui-balo' },
      { id: 'giay-dep', name: 'Giày dép', slug: 'giay-dep' },
      { id: 'day-lung', name: 'Dây lưng', slug: 'day-lung' },
      { id: 'mu', name: 'Mũ', slug: 'mu' },
      { id: 'quan-lot', name: 'Quần lót', slug: 'quan-lot' },
      { id: 'tat', name: 'Tất', slug: 'tat' },
    ]
  }
];

export const NEWS_ARTICLES = [
  {
    id: 'tam-nhin-su-menh',
    title: 'Tầm nhìn & Sứ mệnh NOIR ATELIER',
    summary: 'Kiến tạo phong thái tối giản đương đại, chuẩn mực lịch lãm và bền vững cho quý ông Việt qua từng đường may tinh xảo.',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    date: '15/05/2026'
  },
  {
    id: 'he-thong-cua-hang',
    title: 'Hệ thống Không gian Trải nghiệm',
    summary: 'Hệ sinh thái 12 cửa hàng chuẩn Concept Gallery sang trọng tại Hà Nội, TP. Hồ Chí Minh và Đà Nẵng sẵn sàng đón tiếp quý khách.',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80',
    date: '10/05/2026'
  },
  {
    id: 'chinh-sach-bao-mat',
    title: 'Chính sách Bảo mật Thông tin',
    summary: 'Cam kết bảo vệ 100% dữ liệu cá nhân khách hàng theo chuẩn quốc tế cùng hệ thống thanh toán mã hoá cao cấp.',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    date: '02/05/2026'
  },
  {
    id: 'huong-dan-mua-hang',
    title: 'Hướng dẫn Đặt hàng & Mua sắm Trực tuyến',
    summary: '3 bước đơn giản để sở hữu các thiết kế mới nhất với trải nghiệm mua nhanh và dịch vụ hỗ trợ tư vấn size chuẩn xác.',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    date: '28/04/2026'
  },
  {
    id: 'chinh-sach-doi-hang',
    title: 'Chính sách Đổi hàng Trong 15 Ngày',
    summary: 'Hỗ trợ đổi size và đổi mẫu tận nơi trong vòng 15 ngày trên toàn quốc với thủ tục linh hoạt, tôn trọng trải nghiệm quý khách.',
    image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
    date: '20/04/2026'
  },
  {
    id: 'chinh-sach-van-chuyen',
    title: 'Chính sách Vận chuyển Hỏa tốc & Miễn phí',
    summary: 'Giao hàng hỏa tốc trong 2h tại nội thành và miễn phí vận chuyển cho tất cả đơn hàng từ 500.000₫.',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
    date: '15/04/2026'
  }
];

export const STORES = [
  {
    id: 1,
    name: 'NOIR ATELIER Flagship Tràng Tiền',
    address: '48 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội',
    phone: '024 3982 8888',
    hours: '09:00 - 22:00'
  },
  {
    id: 2,
    name: 'NOIR ATELIER Vincom Bà Triệu',
    address: 'Tầng 2, 191 Bà Triệu, Hai Bà Trưng, Hà Nội',
    phone: '024 3974 6666',
    hours: '09:30 - 22:00'
  },
  {
    id: 3,
    name: 'NOIR ATELIER Đồng Khởi',
    address: '72 Đồng Khởi, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    phone: '028 3822 9999',
    hours: '09:00 - 22:00'
  },
  {
    id: 4,
    name: 'NOIR ATELIER Thảo Điền',
    address: '26 Xuân Thủy, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh',
    phone: '028 3620 5555',
    hours: '09:00 - 21:30'
  }
];
