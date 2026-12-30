import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Loader2, Package, Eye } from 'lucide-react';
import { formatPrice } from '../utils/helpers';

// Icon above the text on phones, beside it on wider screens
const smallButton =
  'flex flex-col items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-brand py-1.5 text-[11px] font-medium text-brand-dark hover:bg-brand/10 sm:flex-row sm:py-2 sm:text-xs';

export default function ProductCard({ product, onAdd, onOrderNow, adding }) {
  const [broken, setBroken] = useState(false); // image failed to load
  const finalPrice = product.finalPrice ?? product.price;
  const discount = finalPrice < product.price ? Math.round((1 - finalPrice / product.price) * 100) : 0;
  const outOfStock = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-lg">
      <Link to={`/product/${product._id}`} aria-label={`View ${product.name}`}
        className="relative block aspect-[3/4] bg-cream">
        {product.image && !broken ? (
          <img src={product.image} alt={product.name} loading="lazy" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-gray-300"><Package size={48} /></span>
        )}
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-[#B76E79] px-2 py-0.5 text-xs font-bold text-white">-{discount}%</span>
        )}
        {(lowStock || outOfStock) && (
          <span className={`absolute bottom-2 left-2 rounded-md px-2 py-0.5 text-xs font-bold text-white ${outOfStock ? 'bg-gray-700' : 'bg-red-600'}`}>
            {outOfStock ? 'Out of Stock' : `Only ${product.stock} left!`}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        <h3 className="flex-1 text-sm font-medium">
          <Link to={`/product/${product._id}`} className="line-clamp-2 hover:text-[#9E5863]">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-[#B76E79]">{formatPrice(finalPrice)}</span>
          {discount > 0 && <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>}
        </div>

        <div className="mt-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onAdd(product)} disabled={outOfStock || adding}
              className={`${smallButton} disabled:border-gray-300 disabled:text-gray-400`}>
              {adding ? <Loader2 size={15} className="animate-spin" /> : <ShoppingCart size={15} />} Add to Cart
            </button>
            <Link to={`/product/${product._id}`} className={smallButton}>
              <Eye size={15} /> Details
            </Link>
          </div>
          <button type="button" onClick={() => onOrderNow(product)} disabled={outOfStock || adding}
            className="w-full rounded-lg bg-[#B76E79] py-2 text-sm font-medium text-white hover:bg-[#9E5863] disabled:bg-gray-300">
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
