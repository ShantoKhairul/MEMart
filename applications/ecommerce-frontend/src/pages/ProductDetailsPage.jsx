import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, Package, Minus, Plus, ShoppingCart } from 'lucide-react';
import { FaFacebookMessenger } from 'react-icons/fa6';
import api from '../api/axios';
import useProductActions from '../hooks/useProductActions';
import { formatPrice, getErrorMessage } from '../utils/helpers';
import { openMessenger, productMessage } from '../utils/messenger';

function Details({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(null); // pointer position while hovering the image
  const { handleAdd, handleOrderNow, addingId, toast } = useProductActions();

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/" className="mt-4 inline-block font-medium text-[#9E5863] hover:underline">Back to store</Link>
      </div>
    );
  }
  if (!product) return <Loader2 size={36} className="mx-auto my-32 animate-spin text-[#B76E79]" />;

  const price = product.finalPrice ?? product.price;
  const outOfStock = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const adding = addingId === product._id;

  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setZoom(`${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`);
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
      <div className="self-start overflow-hidden rounded-2xl border border-slate-200 bg-white"
        onPointerMove={(e) => e.pointerType === 'mouse' && move(e)} onPointerLeave={() => setZoom(null)}>
        {product.image ? (
          <img src={product.image} alt={product.name} style={{ transformOrigin: zoom ?? 'center' }}
            className={`w-full object-contain transition-transform ${zoom ? 'scale-[1.8]' : ''}`} />
        ) : (
          <div className="flex aspect-square items-center justify-center text-gray-300"><Package size={64} /></div>
        )}
      </div>

      <div>
        <h1 className="text-2xl font-bold uppercase">{product.name}</h1>
        <p className="mt-3 flex flex-wrap items-baseline gap-3">
          {price < product.price && <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>}
          <span className="text-3xl font-bold text-[#B76E79]">{formatPrice(price)}</span>
        </p>

        <hr className="my-5 border-slate-200" />

        {product.specifications?.length > 0 && (
          <table className="mb-4 w-full text-sm">
            <tbody>
              {product.specifications.map((row, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <th scope="row" className="w-2/5 py-2 pr-4 text-left align-top font-medium">{row.label}</th>
                  <td className="py-2 text-slate-600">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{product.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-slate-300 bg-white">
            <button type="button" onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} aria-label="Decrease quantity" className="p-3 disabled:opacity-40">
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-bold">{quantity}</span>
            <button type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= product.stock} aria-label="Increase quantity" className="p-3 disabled:opacity-40">
              <Plus size={16} />
            </button>
          </div>
          <button type="button" onClick={() => handleAdd(product, quantity)} disabled={outOfStock || adding}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#B76E79] px-6 py-3 font-bold uppercase text-[#9E5863] hover:bg-[#B76E79]/10 disabled:border-gray-300 disabled:text-gray-400">
            {adding ? <Loader2 size={18} className="animate-spin" /> : <ShoppingCart size={18} />} Add to cart
          </button>
        </div>

        <button type="button" onClick={() => handleOrderNow(product, quantity)} disabled={outOfStock || adding}
          className="mt-3 w-full rounded-full bg-[#B76E79] py-3 font-bold uppercase text-white hover:bg-[#9E5863] disabled:bg-gray-300">
          Order Now
        </button>
        <button type="button" onClick={() => openMessenger(productMessage(product, quantity))} disabled={outOfStock}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#0084FF] py-3 font-bold uppercase text-[#0064D1] disabled:border-gray-300 disabled:text-gray-400">
          <FaFacebookMessenger size={18} /> Order via Messenger
        </button>

        <hr className="my-5 border-slate-200" />
        <p className="text-sm text-slate-500">Category: <span className="font-medium text-slate-700">{product.category}</span></p>
        <p className={`text-sm font-medium ${outOfStock || lowStock ? 'text-red-600' : 'text-emerald-600'}`}>
          {outOfStock ? 'Out of Stock' : lowStock ? `Only ${product.stock} left!` : `In stock (${product.stock} available)`}
        </p>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-24 right-6 z-[70] rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">{toast}</div>
      )}
    </div>
  );
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  return <Details key={id} id={id} />; // key: start fresh when the product changes
}
