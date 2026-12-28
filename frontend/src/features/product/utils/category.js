export const defaultCategoryQuery = {
  search: '', status: 'all', type: 'all', parent_id: '', sort: 'newest', page: 1, per_page: 10,
};

export function categorySlug(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function categoryFormData(category) {
  return {
    name: category?.name ?? '', slug: category?.slug ?? '',
    parent_id: category?.parent_id == null ? '' : String(category.parent_id),
    description: category?.description ?? '', is_active: category?.is_active ?? true,
  };
}

export function validateCategory(values, options, categoryId) {
  const errors = {};
  if (!values.name.trim()) errors.name = ['Vui lòng nhập tên danh mục.'];
  else if ([...values.name.trim()].length > 255) errors.name = ['Tên danh mục tối đa 255 ký tự.'];
  if (!values.slug.trim()) errors.slug = ['Vui lòng nhập đường dẫn danh mục.'];
  else if ([...values.slug.trim()].length > 255) errors.slug = ['Đường dẫn tối đa 255 ký tự.'];
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
    errors.slug = ['Chỉ dùng chữ thường không dấu, số và dấu gạch ngang giữa các từ.'];
  } else if (options.some((item) => item.slug === values.slug.trim() && item.id !== categoryId)) {
    errors.slug = ['Đường dẫn này đã được sử dụng.'];
  }
  if (values.parent_id && !validCategoryParents(options, categoryId).some((item) => String(item.id) === values.parent_id)) {
    errors.parent_id = ['Vui lòng chọn danh mục cha hợp lệ.'];
  }
  if (typeof values.is_active !== 'boolean') errors.is_active = ['Trạng thái hoạt động không hợp lệ.'];
  return errors;
}

export function validCategoryParents(options, categoryId) {
  if (categoryId == null) return options;
  const excluded = new Set([categoryId]);
  const children = new Map();
  for (const item of options) {
    if (!children.has(item.parent_id)) children.set(item.parent_id, []);
    children.get(item.parent_id).push(item.id);
  }
  const queue = [categoryId];
  for (let index = 0; index < queue.length; index += 1) {
    for (const id of children.get(queue[index]) ?? []) {
      if (!excluded.has(id)) { excluded.add(id); queue.push(id); }
    }
  }
  return options.filter((item) => !excluded.has(item.id));
}

export function categoryError(error) {
  const messages = {
    UNAUTHENTICATED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    FORBIDDEN: 'Bạn không có quyền quản lý danh mục.',
    CSRF_TOKEN_MISMATCH: 'Phiên bảo mật đã hết hạn. Vui lòng tải lại trang và thử lại.',
    NOT_FOUND: 'Danh mục không còn tồn tại. Vui lòng tải lại danh sách.',
    SERVER_ERROR: 'Máy chủ gặp sự cố. Vui lòng thử lại sau.',
    NETWORK_ERROR: 'Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối và thử lại.',
  };
  return messages[error.apiCode] ?? Object.values(error.validationErrors ?? {}).flat()[0]
    ?? error.apiMessage ?? 'Không thể thực hiện thao tác. Vui lòng thử lại.';
}

export const categoryNumber = (value) => new Intl.NumberFormat('vi-VN').format(value ?? 0);
