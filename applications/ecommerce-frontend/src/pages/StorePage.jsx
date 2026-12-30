import { useState, useEffect } from 'react';
import { Truck, Banknote, BadgeCheck, RotateCcw, Search, Loader2 } from 'lucide-react';
import api from '../api/axios';
import useProductActions from '../hooks/useProductActions';
import ProductCard from '../components/ProductCard';
import { getErrorMessage } from '../utils/helpers';

const PAGE_SIZE = 12;
const TRUST = [
  [Truck, 'Fast Delivery'],
  [Banknote, 'Cash on Delivery'],
  [BadgeCheck, '100% Authentic'],
  [RotateCcw, 'Easy Returns'],
];

export default function StorePage() {
  const { handleAdd, handleOrderNow, addingId, toast } = useProductActions();

  const [catalog, setCatalog] = useState([]); // for category pills and flash deals
  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products', { params: { limit: 100 } })
      .then(({ data }) => setCatalog(data.products))
      .catch(() => {});
  }, []);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let ignore = false; // drop out-of-order responses
    setLoading(true);
    setError('');
    api.get('/products', { params: { page, limit: PAGE_SIZE, search: search || undefined, category: category || undefined } })
      .then(({ data }) => { if (!ignore) { setProducts(data.products); setPages(data.pages); } })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [page, search, category]);

  const categories = [...new Set(catalog.map((p) => p.category))].sort();
  const deals = catalog.filter((p) => p.isFlashSale === true && (!category || p.category === category));

  const grid = (list) => (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {list.map((p) => <ProductCard key={p._id} product={p} onAdd={handleAdd} onOrderNow={handleOrderNow} adding={addingId === p._id} />)}
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Hero banner. Put the client's photo at public/hero.jpg */}
        <section className="grid overflow-hidden rounded-3xl bg-[#F3E3E3] md:grid-cols-2">
          <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10">
            <h1 className="text-3xl font-bold leading-tight text-plum sm:text-5xl">Premium Hijab & Modest Collection</h1>
            <p lang="bn" className="mt-4 text-lg text-plum/80">শালীনতায় সৌন্দর্য, প্রতিদিনের আরামে।</p>
            <button onClick={() => document.getElementById('all-products')?.scrollIntoView({ behavior: 'smooth' })}
              className="mt-6 rounded-full bg-brand px-7 py-3 font-semibold text-white hover:bg-brand-dark">
              Shop Collection
            </button>
          </div>
          <img src="/hero.jpg" alt="ME Mart hijab collection"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/products/Zafran-Kuci-Hijab-1.jpg'; }}
            className="h-80 w-full object-cover object-top md:h-[28rem]" />
        </section>

        {/* Trust strip */}
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {TRUST.map(([Icon, title]) => (
            <div key={title} className="flex items-center gap-3 rounded-xl bg-white p-4 text-sm font-medium shadow-sm">
              <Icon size={24} className="shrink-0 text-[#B76E79]" /> {title}
            </div>
          ))}
        </section>

        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search products..."
            className="w-full rounded-xl bg-white py-3 pl-10 pr-4 shadow-sm outline-none focus:ring-2 focus:ring-[#B76E79]" />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {['', ...categories].map((c) => (
            <button key={c || 'all'} onClick={() => { setCategory(c); setPage(1); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${category === c ? 'bg-[#B76E79] text-white' : 'bg-white text-gray-600'}`}>
              {c || 'All'}
            </button>
          ))}
        </div>

        {!search && deals.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-bold">🔥 Flash Sale / Hot Deals</h2>
            {grid(deals)}
          </section>
        )}

        <section id="all-products" className="scroll-mt-20">
          <h2 className="mb-3 text-xl font-bold">Just For You (All Products)</h2>
          {loading ? (
            <Loader2 size={36} className="mx-auto my-16 animate-spin text-[#B76E79]" />
          ) : error ? (
            <p className="rounded-xl bg-red-50 p-6 text-center text-red-600">{error}</p>
          ) : products.length === 0 ? (
            <p className="rounded-xl bg-white p-12 text-center text-gray-500">No products found.</p>
          ) : grid(products)}

          {pages > 1 && !loading && (
            <div className="mt-6 flex items-center justify-center gap-4 text-sm">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-lg bg-white px-4 py-2 disabled:opacity-40">Previous</button>
              <span>Page {page} of {pages}</span>
              <button disabled={page === pages} onClick={() => setPage(page + 1)} className="rounded-lg bg-white px-4 py-2 disabled:opacity-40">Next</button>
            </div>
          )}
        </section>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-24 right-6 z-[70] rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">{toast}</div>
      )}
    </div>
  );
}