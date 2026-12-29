import { useCallback, useEffect, useRef, useState } from 'react';

import {
  getCart,
  updateCartItem,
  removeCartItem,
} from './api.js';

export { useApiState as useOrderApiState }
  from '../../hooks/useApiState.js';

function getErrorMessage(error) {
  const validationMessage = Object.values(
    error.validationErrors ?? {}
  ).flat()[0];

  if (validationMessage === 'Insufficient stock.') {
    return 'Số lượng sản phẩm vượt quá tồn kho.';
  }

  if (validationMessage === 'This product is not available.') {
    return 'Sản phẩm hiện không còn kinh doanh.';
  }

  return (
    validationMessage ||
    error.apiMessage ||
    'Không thể xử lý yêu cầu. Vui lòng thử lại.'
  );
}

export function useCart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState('');

  const mutationLock = useRef(false);

  // Lấy giỏ hàng từ Backend.
  const reload = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getCart();

      setCart(response.data.data);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  // Tự động lấy giỏ hàng khi mở trang.
  useEffect(() => {
    void reload();
  }, [reload]);

  // Xử lý các thao tác chỉnh sửa giỏ hàng.
  async function performMutation(request) {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    setMutating(true);
    setError('');

    try {
      const response = await request();

      setCart(response.data.data);

      return true;
    } catch (error) {
      setError(getErrorMessage(error));

      return false;
    } finally {
      mutationLock.current = false;
      setMutating(false);
    }
  }

  // Cập nhật số lượng.
  function updateQuantity(id, quantity) {
    return performMutation(() =>
      updateCartItem(id, { quantity })
    );
  }

  // Xóa sản phẩm.
  function removeItem(id) {
    return performMutation(() =>
      removeCartItem(id)
    );
  }

  return {
    cart,
    loading,
    mutating,
    error,
    reload,
    updateQuantity,
    removeItem,
  };
}