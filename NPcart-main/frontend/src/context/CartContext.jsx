import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem("nepkartCart") || "[]"));

  function persist(next) {
    setItems(next);
    localStorage.setItem("nepkartCart", JSON.stringify(next));
  }

  function add(product, quantity = 1) {
    const existing = items.find((item) => item.product === product._id);
    const next = existing
      ? items.map((item) => (item.product === product._id ? { ...item, quantity: item.quantity + quantity } : item))
      : [...items, { product: product._id, name: product.name, price: product.price, image: product.image, shop: product.shop?._id || product.shop, quantity }];
    persist(next);
  }

  function remove(productId) {
    persist(items.filter((item) => item.product !== productId));
  }

  function clear() {
    persist([]);
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const value = useMemo(() => ({ items, add, remove, clear, total }), [items, total]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
