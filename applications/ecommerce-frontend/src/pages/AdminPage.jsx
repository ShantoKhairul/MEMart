import { useState, useEffect, useCallback, useRef } from 'react';
import { Loader2, Pencil, Trash2, Plus, Save, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import { formatPrice, getErrorMessage } from '../utils/helpers';
import { HIJAB_CATEGORIES } from '../utils/brand';
import { shrinkPhoto } from '../utils/image';

const PAGE_SIZE = 10;
// Pre-filled for new products. Check them before saving: customers see these.
const DEFAULT_SPECS = [
  { label: 'Fabric', value: 'Soft Georgette' },
  { label: 'Size / Dimension', value: '72 x 30 inches' },
  { label: 'Coverage', value: 'Full Coverage' },
  { label: 'Color', value: '' },
  { label: 'Origin', value: '' },
  { label: 'Care Instruction', value: '' },
];
const emptyForm = { name: '', description: '', price: '', category: '', stock: '', image: '', discountPrice: '', rating: '', isFlashSale: false, specifications: DEFAULT_SPECS };
const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';

/* ------------------------------------------------------------------ */
/* Products tab: create / edit form + product list                     */
/* ------------------------------------------------------------------ */
function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = "add" mode
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState(null); // { type: 'success' | 'error', text }
  const [deletingId, setDeletingId] = useState(null);

  const [file, setFile] = useState(null); // photo picked but not yet uploaded
  const [preview, setPreview] = useState('');
  const fileInput = useRef(null);

  const clearFile = () => {
    setFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url); // free the memory
  }, [file]);

  const loadProducts = useCallback(async () => {
    try {
      const { data } = await api.get('/products', { params: { page, limit: PAGE_SIZE } });
      setProducts(data.products);
      setPages(data.pages);
      setListError('');
    } catch (err) {
      setListError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const setSpecs = (specifications) => setForm({ ...form, specifications });
  const changeSpec = (index, key, value) =>
    setSpecs(form.specifications.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    clearFile();
  };

  const startEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
      image: product.image?.startsWith('data:') ? '' : product.image || '',
      discountPrice: product.discountPrice ?? '',
      rating: product.rating || '',
      isFlashSale: !!product.isFlashSale,
      // Products without details get the labels only, so nothing is claimed by accident
      specifications: product.specifications?.length
        ? product.specifications.map(({ label, value }) => ({ label, value }))
        : DEFAULT_SPECS.map(({ label }) => ({ label, value: '' })),
    });
    setEditingId(product._id);
    setFormMessage(null);
    clearFile();
    window.scrollTo({ top: 0, behavior: 'smooth' }); // bring the form into view
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMessage(null);
    setSaving(true);

    const wasEditing = !!editingId;
    // Inputs give us strings, but the API expects numbers
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim() || undefined, // empty = keep the current image
      discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
      rating: form.rating === '' ? undefined : Number(form.rating),
      isFlashSale: form.isFlashSale,
      // Rows left half empty are not saved
      specifications: form.specifications
        .map((row) => ({ label: row.label.trim(), value: row.value.trim() }))
        .filter((row) => row.label && row.value),
    };

    try {
      if (file) {
        const data = new FormData();
        data.append('image', await shrinkPhoto(file));
        const res = await api.post('/products/upload', data);
        payload.image = res.data.imageUrl;
        // Remember it, so trying again after a form error doesn't upload twice
        setForm((current) => ({ ...current, image: res.data.imageUrl }));
        clearFile();
      }
      if (wasEditing) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setFormMessage({ type: 'success', text: wasEditing ? 'Product updated.' : 'Product created.' });
      resetForm();

      // The API lists newest first, so a new product shows up on page 1
      if (!wasEditing && page !== 1) setPage(1);
      else await loadProducts();
    } catch (err) {
      setFormMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    setDeletingId(product._id);
    try {
      await api.delete(`/products/${product._id}`);
      if (editingId === product._id) resetForm();
      // If we just deleted the last item on this page, step back one page
      if (products.length === 1 && page > 1) setPage(page - 1);
      else await loadProducts();
    } catch (err) {
      setListError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">{editingId ? 'Edit product' : 'Add a new product'}</h2>

        {formMessage && (
          <div
            className={`mb-4 rounded-lg px-4 py-3 text-sm ${
              formMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
            }`}
          >
            {formMessage.text}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
            <input name="name" value={form.name} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
            <select name="category" value={form.category} onChange={handleChange} required className={inputClass}>
              <option value="">Select Hijab Category</option>
              {HIJAB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Price (৳)</label>
            <input
              type="number" name="price" min="0" step="0.01"
              value={form.price} onChange={handleChange} required className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Stock</label>
            <input
              type="number" name="stock" min="0" step="1"
              value={form.stock} onChange={handleChange} required className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <span className="mb-1 block text-sm font-medium text-slate-700">Product photo</span>
            <div className="flex items-start gap-4">
              <div className="flex aspect-[3/4] w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-cream text-center text-xs text-slate-400">
                {preview || form.image ? (
                  <img src={preview || form.image} alt="Product preview" className="h-full w-full object-cover" />
                ) : 'No photo'}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <input ref={fileInput} type="file" accept="image/*" aria-label="Product Image File"
                  onChange={(e) => setFile(e.target.files[0] ?? null)}
                  className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand file:px-4 file:py-2 file:font-medium file:text-white hover:file:bg-brand-dark" />
                <label className="block text-xs text-slate-500">
                  Or paste an image URL (optional)
                  <input type="text" name="image" value={form.image} onChange={handleChange} disabled={!!file} className={`${inputClass} mt-1 text-sm disabled:bg-slate-100`} />
                </label>
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Discount price (৳, optional)</label>
            <input
              type="number" name="discountPrice" min="0" step="0.01"
              value={form.discountPrice} onChange={handleChange} className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Rating 1–5 (optional)</label>
            <input
              type="number" name="rating" min="1" max="5" step="0.1"
              value={form.rating} onChange={handleChange} className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
            <input type="checkbox" name="isFlashSale" checked={form.isFlashSale} onChange={handleChange} /> Flash sale
          </label>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              name="description" rows="3"
              value={form.description} onChange={handleChange} required className={inputClass}
            />
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-medium text-slate-700">Product Details / Specifications</legend>
          <div className="space-y-2">
            {form.specifications.map((row, i) => (
              <div key={i} className="flex gap-2">
                <input value={row.label} onChange={(e) => changeSpec(i, 'label', e.target.value)} placeholder="Label" aria-label="Detail label" className={inputClass} />
                <input value={row.value} onChange={(e) => changeSpec(i, 'value', e.target.value)} placeholder="Value" aria-label="Detail value" className={inputClass} />
                <button type="button" onClick={() => setSpecs(form.specifications.filter((_, n) => n !== i))} aria-label="Remove row" className="px-2 text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setSpecs([...form.specifications, { label: '', value: '' }])}
            className="mt-2 flex items-center gap-1 text-sm font-medium text-[#9E5863] hover:underline">
            <Plus size={14} /> Add row
          </button>
        </fieldset>

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : editingId ? <Save size={18} /> : <Plus size={18} />}
            {editingId ? 'Save changes' : 'Add product'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              <X size={18} /> Cancel
            </button>
          )}
        </div>
      </form>

      {/* List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 px-6 py-4 text-lg font-semibold">All products</h2>

        {listError && <div className="m-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{listError}</div>}

        {loading ? (
          <div className="flex justify-center py-16 text-brand-dark">
            <Loader2 size={32} className="animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <p className="py-16 text-center text-slate-500">No products yet. Add your first one above.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium">
                      <span className="flex items-center gap-3">
                        <img src={product.image} alt="" className="h-12 w-9 shrink-0 rounded object-cover" />
                        {product.name}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-600">{product.category}</td>
                    <td className="whitespace-nowrap px-6 py-3">
                      {formatPrice(product.finalPrice ?? product.price)}
                      {product.finalPrice < product.price && <span className="ml-2 text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>}
                    </td>
                    <td className={`px-6 py-3 ${product.stock === 0 ? 'font-medium text-red-500' : ''}`}>
                      {product.stock}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => startEdit(product)}
                          className="flex items-center gap-1 text-brand-dark hover:underline"
                        >
                          <Pencil size={14} /> Edit Price / Details
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product._id}
                          className="flex items-center gap-1 text-red-500 hover:underline disabled:opacity-50"
                        >
                          {deletingId === product._id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-center gap-4 border-t border-slate-200 py-4">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="text-sm text-slate-500">Page {page} of {pages}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === pages}
              className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Manage Products</h1>
      <ProductsTab />
    </div>
  );
}
