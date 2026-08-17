import { useEffect, useState } from "react";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";
import ProductCard from "../../components/ProductCard.jsx";

export default function Wishlist() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get("/wishlist").then((res) => setProducts(res.data.wishlist.products || []));
  }, []);

  return (
    <PageShell title="Wishlist" subtitle="Saved products for later purchase.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => <ProductCard product={product} key={product._id} />)}
      </div>
    </PageShell>
  );
}
