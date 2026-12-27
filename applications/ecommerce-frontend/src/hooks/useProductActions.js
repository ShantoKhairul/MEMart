import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getErrorMessage } from '../utils/helpers';

// Add to Cart / Order Now, shared by the store and the product details page
export default function useProductActions() {
  const { user } = useAuth();
  const { items, addToCart } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [addingId, setAddingId] = useState(null);
  const [toast, setToast] = useState('');
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleAdd = async (product, quantity = 1) => {
    if (!user) {
      navigate('/login', { state: { from: pathname } });
      return false;
    }
    setAddingId(product._id);
    try {
      await addToCart(product._id, quantity);
      setToast(`${product.name} added to cart`);
      return true;
    } catch (err) {
      setToast(getErrorMessage(err));
      return false;
    } finally {
      setAddingId(null);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(''), 2500);
    }
  };

  // Only adds what is missing, so Add to Cart followed by Order Now doesn't double up
  const handleOrderNow = async (product, quantity = 1) => {
    const inCart = items.find((i) => i.product._id === product._id)?.quantity ?? 0;
    const missing = quantity - inCart;
    if (user && missing <= 0) return navigate('/cart');
    if (await handleAdd(product, user ? missing : quantity)) navigate('/cart');
  };

  return { handleAdd, handleOrderNow, addingId, toast };
}
