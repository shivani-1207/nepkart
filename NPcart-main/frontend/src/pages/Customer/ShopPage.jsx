import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";
import ProductCard from "../../components/ProductCard.jsx";
import { demoProducts, demoShops } from "../../data/demoData.js";

export default function ShopPage() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get(`/customer/shops/${id}`).then((res) => {
      setShop(res.data.shop);
      setProducts(res.data.products);
    }).catch(() => {
      const fallbackShop = demoShops.find((item) => item._id === id);
      setShop(fallbackShop);
      setProducts(demoProducts.filter((product) => product.shop?._id === id));
    });
  }, [id]);

  return (
    <PageShell title={shop?.name || "Shop"} subtitle={`${shop?.category || ""} | ${shop?.address?.line1 || ""}`}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => <ProductCard product={{ ...product, shop: product.shop || shop }} key={product._id} />)}
      </div>
      {!products.length && <p className="panel p-4 text-sm text-slate-600">No products found for this shop yet.</p>}
    </PageShell>
  );
}
