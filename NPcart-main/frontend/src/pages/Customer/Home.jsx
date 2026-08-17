import { AlertCircle, ArrowRight, MapPin, Search, ShoppingBag, Store, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";
import ProductCard from "../../components/ProductCard.jsx";
import { demoProducts, demoShops } from "../../data/demoData.js";

export default function Home() {
  const [shops, setShops] = useState(demoShops);
  const [products, setProducts] = useState(demoProducts);
  const [filters, setFilters] = useState({ search: "", category: "", maxPrice: "" });
  const [status, setStatus] = useState({ loading: true, usingDemo: true, message: "Loading local shops..." });

  useEffect(() => {
    async function loadMarketplace() {
      try {
        const [shopsResponse, productsResponse] = await Promise.all([
          api.get("/customer/shops"),
          api.get("/products")
        ]);

        const apiShops = shopsResponse.data.shops || [];
        const apiProducts = productsResponse.data.products || [];

        setShops(apiShops.length ? apiShops : demoShops);
        setProducts(apiProducts.length ? apiProducts : demoProducts);
        setStatus({
          loading: false,
          usingDemo: !apiShops.length || !apiProducts.length,
          message: apiShops.length && apiProducts.length ? "" : "Some live items are not available yet, so Nepkart is showing sample marketplace items."
        });
      } catch (error) {
        setShops(demoShops);
        setProducts(demoProducts);
        setStatus({
          loading: false,
          usingDemo: true,
          message: "Marketplace is waking up. Showing sample items for now."
        });
      }
    }

    loadMarketplace();
  }, []);

  const visible = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = !filters.search || product.name.toLowerCase().includes(filters.search.toLowerCase());
      const matchesCategory = !filters.category || product.category === filters.category;
      const matchesPrice = !filters.maxPrice || product.price <= Number(filters.maxPrice);
      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, filters]);

  return (
    <PageShell
      title="Nepkart Siddhartha Nagar"
      subtitle="Browse approved local shops, compare products, and order grocery, medical, and daily needs from nearby sellers."
    >
            <section className="mb-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-soft fade-in-up">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-[24rem] overflow-hidden rounded-[2rem]">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80"
              alt="Local grocery store shelves"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950/75 via-slate-950/15 to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 lg:p-10 text-white">
              <div>
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-sm font-bold text-teal-800 shadow-sm">
                  <MapPin size={16} /> Built for Siddhartha Nagar
                </p>
                <h2 className="max-w-3xl text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Order groceries from trusted local shops in minutes.
                </h2>
                <div className="mt-4 space-y-2 text-slate-100/90 font-medium">
                  <p>✅ Same day delivery</p>
                  <p>✅ Secure payment</p>
                  <p>✅ Nearby sellers</p>
                </div>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-100/80 sm:text-base sm:leading-7">
                  A cleaner local-commerce experience for nearby grocery, medical, general, and stationery sellers with COD, online payment readiness, and admin-approved shops.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Link className="btn-primary w-full justify-center" to="#products">
                  <ShoppingBag size={18} /> Browse products
                </Link>
                <Link className="btn-secondary w-full justify-center" to="/login">
                  Login <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-5 rounded-[2rem] bg-slate-950/5 p-6 sm:p-8 lg:p-10">
            <div className="rounded-[1.75rem] border border-slate-100 bg-white/95 p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Market insight</p>
              <h3 className="mt-4 text-2xl font-black text-slate-950">Deliver locally, shop globally</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Show customers nearby products, accept online payments, and keep all orders on one dashboard.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.75rem] border border-slate-100 bg-white/95 p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <p className="text-sm font-semibold text-teal-700">{products.length} Products</p>
                <p className="mt-2 text-2xl font-black text-slate-950">Fast discovery</p>
              </div>
              <div className="rounded-[1.75rem] border border-slate-100 bg-white/95 p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <p className="text-sm font-semibold text-teal-700">{shops.length} Shops</p>
                <p className="mt-2 text-2xl font-black text-slate-950">Verified sellers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(status.loading || status.usingDemo) && (
        <div className="mb-4 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{status.loading ? "Loading nearby shops..." : status.message}</span>
        </div>
      )}

      {/* Search moved to top navbar — small filters panel kept here for quick faceting */}
      <section className="mb-8 grid min-w-0 gap-3 rounded-lg border border-teal-100 bg-white p-3 shadow-soft sm:p-4 md:grid-cols-[minmax(0,1fr)_minmax(150px,200px)_minmax(130px,170px)]">
        <div className="min-w-0">
          <button className="btn-secondary mr-2">Filters</button>
          <span className="text-sm text-slate-600">Use the top search for quick product lookup</span>
        </div>
        <select className="field min-w-0" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          <option>Grocery</option>
          <option>Medical</option>
          <option>General</option>
          <option>Stationery</option>
        </select>
        <input className="field min-w-0" type="number" placeholder="Max price" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
      </section>

      <section className="mb-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Approved shops</h2>
            <p className="muted-text">Only admin-approved local sellers appear here.</p>
          </div>
        </div>
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {shops.map((shop, index) => (
            <Link className="group h-full flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl" to={`/shops/${shop._id}`} key={shop._id}>
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-lg bg-teal-50 text-teal-700">
                {index % 2 === 0 ? <Store size={23} /> : <ShoppingBag size={23} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-teal-700">{shop.category}</p>
                <h3 className="mt-1 text-lg font-extrabold text-slate-950">{shop.name}</h3>
                <p className="mt-2 min-h-10 text-sm leading-5 text-slate-600">{shop.address?.line1 || "Siddhartha Nagar"}</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="badge-soft bg-emerald-50 text-emerald-700">Approved</span>
                <span className="text-sm font-bold text-teal-700 transition group-hover:translate-x-1">View shop</span>
              </div>
            </Link>
          ))}
        </div>
        {!shops.length && <p className="rounded-md bg-white p-4 text-sm text-slate-600">No approved shops yet. Register as shopkeeper, then approve the shop from admin panel.</p>}
      </section>

      <section id="products">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Products near you</h2>
            <p className="muted-text">Search, filter, add to cart, or save items for later.</p>
          </div>
          <span className="badge-soft hidden bg-slate-100 text-slate-700 sm:inline-flex">{visible.length} visible</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product) => <ProductCard product={product} key={product._id} />)}
        </div>
        {!visible.length && <p className="rounded-md bg-white p-4 text-sm text-slate-600">No products match this filter. Try another category or remove max price.</p>}
      </section>
    </PageShell>
  );
}
