import { Eye, EyeOff, ImagePlus, PackagePlus, Pencil, RefreshCw, Save, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

const categories = ["Grocery", "Medical", "General", "Stationery"];
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const maxImageSizeMb = 3;
const emptyForm = {
  name: "",
  category: "Grocery",
  price: "",
  stock: "",
  description: "",
  image: "",
  isActive: true
};

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const activeCount = useMemo(() => products.filter((product) => product.isActive !== false).length, [products]);
  const lowStockCount = useMemo(() => products.filter((product) => product.stock <= 5).length, [products]);

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/shopkeeper/products");
      setProducts(data.products || []);
      setShop(data.shop || null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(form.image);
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, form.image]);

  function resetForm() {
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);
  }

  function startEdit(product) {
    setEditingId(product._id);
    setImageFile(null);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      description: product.description || "",
      image: product.image || "",
      isActive: product.isActive !== false
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleImageFile(file) {
    if (!file) {
      setImageFile(null);
      return;
    }

    if (!allowedImageTypes.includes(file.type)) {
      toast.error("Only JPG, PNG, or WEBP images are allowed");
      return;
    }

    if (file.size > maxImageSizeMb * 1024 * 1024) {
      toast.error(`Image must be smaller than ${maxImageSizeMb} MB`);
      return;
    }

    setImageFile(file);
  }

  function buildPayload() {
    const payload = new FormData();
    payload.append("name", form.name.trim());
    payload.append("category", form.category);
    payload.append("price", String(Number(form.price)));
    payload.append("stock", String(Number(form.stock)));
    payload.append("description", form.description.trim());
    payload.append("isActive", String(form.isActive));
    if (imageFile) {
      payload.append("image", imageFile);
    } else {
      payload.append("image", form.image.trim());
    }
    return payload;
  }

  async function submit(e) {
    e.preventDefault();

    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      toast.error("Price and stock cannot be negative");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/shopkeeper/products/${editingId}`, buildPayload());
        toast.success("Product updated");
      } else {
        await api.post("/shopkeeper/products", buildPayload());
        toast.success("Product added to your shop");
      }
      resetForm();
      await loadProducts();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;

    try {
      await api.delete(`/shopkeeper/products/${product._id}`);
      toast.success("Product deleted");
      if (editingId === product._id) resetForm();
      await loadProducts();
    } catch (requestError) {
      toast.error(requestError.message);
    }
  }

  async function toggleProduct(product) {
    try {
      await api.put(`/shopkeeper/products/${product._id}`, {
        isActive: product.isActive === false
      });
      toast.success(product.isActive === false ? "Product is visible now" : "Product hidden from customers");
      await loadProducts();
    } catch (requestError) {
      toast.error(requestError.message);
    }
  }

  return (
    <PageShell
      title="Manage products"
      subtitle="Products added here are saved directly to MongoDB and shown to customers after your shop is approved."
      actions={
        <button className="btn-secondary" onClick={loadProducts} type="button">
          <RefreshCw size={17} /> Refresh
        </button>
      }
    >
      {error && (
        <div className="mb-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="panel p-4">
          <p className="text-sm text-slate-500">Shop</p>
          <p className="mt-1 font-bold text-slate-950">{shop?.name || "Not available"}</p>
        </div>
        <div className="panel p-4">
          <p className="text-sm text-slate-500">Visible products</p>
          <p className="mt-1 text-2xl font-bold text-slate-950">{activeCount}</p>
        </div>
        <div className="panel p-4">
          <p className="text-sm text-slate-500">Low stock</p>
          <p className="mt-1 text-2xl font-bold text-slate-950">{lowStockCount}</p>
        </div>
      </section>

      {!error && (
        <form onSubmit={submit} className="panel mb-8 grid gap-4 p-5 md:grid-cols-2">
          <div className="md:col-span-2 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-950">{editingId ? "Edit product" : "Add a product"}</h2>
              <p className="text-sm text-slate-500">Upload JPG, PNG, or WEBP images. Files are stored in Cloudinary.</p>
            </div>
            {editingId && (
              <button className="btn-secondary" type="button" onClick={resetForm}>
                <X size={17} /> Cancel edit
              </button>
            )}
          </div>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Product name</span>
            <input className="field" required placeholder="e.g. Tata Salt 1kg" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Category</span>
            <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Price (INR)</span>
            <input className="field" required min="0" step="0.01" type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Available stock</span>
            <input className="field" required min="0" type="number" placeholder="Stock quantity" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </label>

          <div className="md:col-span-2 grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 md:grid-cols-[180px_1fr]">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              {imagePreview ? (
                <img className="h-44 w-full object-cover" src={imagePreview} alt="Product preview" />
              ) : (
                <div className="grid h-44 place-items-center text-center text-sm text-slate-500">
                  <div>
                    <ImagePlus className="mx-auto mb-2 text-slate-400" size={28} />
                    No image selected
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <label className="space-y-1 block">
                <span className="text-sm font-semibold text-slate-700">Upload image to Cloudinary</span>
                <span className="flex min-h-12 cursor-pointer items-center gap-2 rounded-md border border-dashed border-teal-300 bg-white px-3 py-2 text-sm text-slate-600 transition hover:bg-teal-50">
                  <ImagePlus size={18} />
                  {imageFile?.name || "Choose image file"}
                  <input className="sr-only" accept="image/jpeg,image/png,image/webp" type="file" onChange={(e) => handleImageFile(e.target.files?.[0])} />
                </span>
              </label>
              <label className="space-y-1 block">
                <span className="text-sm font-semibold text-slate-700">Or paste image URL</span>
                <input
                  className="field"
                  placeholder="https://example.com/product.jpg"
                  value={form.image}
                  onChange={(e) => {
                    setImageFile(null);
                    setForm({ ...form, image: e.target.value });
                  }}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="rounded-full bg-white px-2 py-1">Max {maxImageSizeMb} MB</span>
                <span className="rounded-full bg-white px-2 py-1">JPG/PNG/WEBP</span>
                {(imageFile || form.image) && (
                  <button
                    className="rounded-full bg-white px-2 py-1 font-semibold text-rose-600"
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setForm({ ...form, image: "" });
                    }}
                  >
                    Clear image
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="space-y-1 md:col-span-2">
            <span className="text-sm font-semibold text-slate-700">Description</span>
            <textarea className="field min-h-24" placeholder="Short product details" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>

          <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
            <input checked={form.isActive} type="checkbox" onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Visible to customers
          </label>

          <button className="btn-primary md:col-span-2" disabled={saving}>
            {editingId ? <Save size={17} /> : <PackagePlus size={17} />}
            {saving ? "Saving..." : editingId ? "Save changes" : "Add product"}
          </button>
        </form>
      )}

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-950">Your products</h2>
          <p className="text-sm text-slate-500">{products.length} products in your catalog</p>
        </div>

        {loading ? (
          <div className="panel p-6 text-sm text-slate-600">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="panel p-6 text-center">
            <PackagePlus className="mx-auto text-slate-400" size={28} />
            <p className="mt-2 font-semibold">No products added yet</p>
            <p className="text-sm text-slate-500">Use the form above to add your first product.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article className={`panel overflow-hidden ${product.isActive === false ? "opacity-70" : ""}`} key={product._id}>
                <img
                  className="h-44 w-full object-cover"
                  src={product.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"}
                  alt={product.name}
                />
                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase text-teal-700">{product.category}</p>
                      <h3 className="font-bold text-slate-950">{product.name}</h3>
                    </div>
                    <span className={`rounded-md px-2 py-1 text-xs font-semibold ${product.stock > 5 ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>
                      Stock {product.stock}
                    </span>
                  </div>
                  <p className="line-clamp-2 min-h-10 text-sm text-slate-600">{product.description || "No description"}</p>
                  <p className="text-xl font-bold text-slate-950">INR {product.price}</p>
                  <div className="grid grid-cols-3 gap-2">
                    <button className="btn-secondary" type="button" onClick={() => startEdit(product)} title="Edit product">
                      <Pencil size={16} />
                    </button>
                    <button className="btn-secondary" type="button" onClick={() => toggleProduct(product)} title={product.isActive === false ? "Show product" : "Hide product"}>
                      {product.isActive === false ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button className="btn-secondary" type="button" onClick={() => removeProduct(product)} title="Delete product">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
