import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  const fetchCart = async () => {
    if (user && user.role === 'ROLE_CONSUMER') {
      try {
        const res = await axios.get('/cart');
        setCartItems(res.data);
      } catch (err) {
        console.error("Error fetching cart:", err);
      }
    } else {
      setCartItems([]);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  useEffect(() => {
    // Recalculate count and totals
    const count = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const total = cartItems.reduce((acc, item) => acc + (item.product.pricePerUnit * item.quantity), 0);
    setCartCount(count);
    setCartTotal(total);
  }, [cartItems]);

  const addToCart = async (productId, quantity) => {
    try {
      const res = await axios.post('/cart', { productId, quantity });
      fetchCart();
      return { success: true, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Could not add to cart." };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await axios.put(`/cart/${itemId}?quantity=${quantity}`);
      fetchCart();
      return { success: true, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Could not update quantity." };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const res = await axios.delete(`/cart/${itemId}`);
      fetchCart();
      return { success: true, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Could not remove item." };
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete('/cart/clear');
      setCartItems([]);
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  return (
    <CartContext.Provider value={{ cartItems, cartCount, cartTotal, addToCart, updateQuantity, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
