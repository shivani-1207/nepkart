import { Heart, ShoppingCart, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";

export default function ProductCard({ product }) {
  const { add } = useCart();

  async function wishlist() {
    try {
      await api.post("/wishlist", { product: product._id });
      toast.success("Saved to wishlist");
    } catch (error) {
      toast.error("Login as customer to use wishlist");
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl">
      <div className="relative overflow-hidden">
        <img
          src={product.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"}
          alt={product.name}
          loading="lazy"
          className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="badge-soft absolute left-3 top-3 bg-white/95 text-teal-800 shadow-sm">
          {product.category || "Product"}
        </span>
        <button
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/70 bg-white/95 text-rose-500 shadow-sm transition hover:bg-rose-50"
          title="Wishlist"
          onClick={wishlist}
        >
          <Heart size={17} />
        </button>
      </div>
      <div className="flex min-h-48 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 font-bold text-slate-950">{product.name}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-slate-500">{product.shop?.name || "Local Nepkart seller"}</p>
        </div>
        <div className="flex items-center justify-between">
          <strong className="text-lg text-slate-950">INR {product.price}</strong>
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
            <Star size={15} fill="currentColor" /> {product.avgRating || 0} ({product.totalReviews || 0})
          </span>
        </div>
        <p className="text-xs font-semibold text-slate-500">{product.stock ?? 0} items in stock</p>
        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2">
          <button className="btn-primary" onClick={() => add(product)}>
            <ShoppingCart size={17} /> Add
          </button>
          <button className="btn-secondary px-3" title="Wishlist" onClick={wishlist}>
            <Heart size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}
