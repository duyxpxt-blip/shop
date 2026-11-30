/**
 * Định dạng tiền tệ tiếng Việt theo yêu cầu chuẩn: ví dụ "289,000₫"
 */
export const formatCurrency = (amount) => {
  if (typeof amount !== 'number') return '0₫';
  return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
};

/**
 * Rút gọn chuỗi văn bản nếu quá dài
 */
export const truncateText = (text, maxLength = 80) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};
