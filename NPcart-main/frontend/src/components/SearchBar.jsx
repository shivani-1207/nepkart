import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const timer = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setActiveIdx(-1);
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!query) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        // Try server-side search; fall back to fetching all products
        const res = await api.get(`/products?search=${encodeURIComponent(query)}&limit=8`);
        const items = res.data?.products || res.data || [];
        setSuggestions(items.slice(0, 8));
      } catch (err) {
        try {
          const res = await api.get(`/products`);
          const items = res.data?.products || res.data || [];
          const filtered = items.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
          setSuggestions(filtered);
        } catch (err2) {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
        setOpen(true);
      }
    }, 250);

    return () => clearTimeout(timer.current);
  }, [query]);

  function onKeyDown(e) {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = suggestions[activeIdx] || suggestions[0];
      if (item) navigate(`/products/${item._id}`);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIdx(-1);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          aria-label="Search products"
          className="field field-with-icon w-full pr-3"
          placeholder="Search products, shops or categories"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(-1);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => { if (suggestions.length) setOpen(true); }}
        />
      </div>
      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 z-50 mt-2 max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {suggestions.map((s, idx) => (
            <li
              key={s._id || `${s.name}-${idx}`}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm transition hover:bg-slate-50 ${idx === activeIdx ? "bg-slate-50" : ""}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => navigate(`/products/${s._id}`)}
            >
              <img src={s.image || s.images?.[0] || "https://via.placeholder.com/48"} alt={s.name} className="h-10 w-10 rounded object-cover" />
              <div className="min-w-0">
                <div className="truncate font-semibold text-slate-900">{s.name}</div>
                <div className="truncate text-xs text-slate-500">{s.shopName || s.shop?.name || s.category || ""}</div>
              </div>
              <div className="ml-auto text-sm font-bold text-teal-700">{s.price ? `₹${s.price}` : ""}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
