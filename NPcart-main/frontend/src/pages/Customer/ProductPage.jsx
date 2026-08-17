import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";
import ProductCard from "../../components/ProductCard.jsx";
import ReviewCard from "../../components/ReviewCard.jsx";
import { demoProducts, demoReviews } from "../../data/demoData.js";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data.product)).catch(() => {
      setProduct(demoProducts.find((item) => item._id === id) || null);
    });
    api.get(`/reviews/product/${id}`).then((res) => setReviews(res.data.reviews)).catch(() => setReviews(demoReviews));
  }, [id]);

  return (
    <PageShell title={product?.name || "Product"} subtitle={product?.description}>
      {product && <div className="max-w-sm"><ProductCard product={product} /></div>}
      <h2 className="mb-3 mt-8 text-lg font-bold">Customer reviews</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {reviews.map((review) => <ReviewCard review={review} key={review._id} />)}
      </div>
    </PageShell>
  );
}
