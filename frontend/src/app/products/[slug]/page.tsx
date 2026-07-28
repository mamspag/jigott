"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProductDetailPage } from "../../../components/product/ProductDetailPage";
import api from "../../../utils/api";

export default function ProductRoute() {
  const params = useParams();
  const slug = params?.slug as string;
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    api.get(`/products/${slug}`)
      .then(res => {
        const prod = res.data;
        if (prod.images && prod.images.trim()) {
          prod.media = prod.images.split(',').map((url: string) => {
            const trimmedUrl = url.trim();
            const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(trimmedUrl);
            return {
              type: isVideo ? 'video' : 'image',
              url: trimmedUrl
            };
          });
        } else if (!prod.media && prod.variants.length > 0) {
          prod.media = prod.variants.filter((v: any) => v.imageUrl).map((v: any) => {
            const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(v.imageUrl);
            return {
              type: isVideo ? 'video' : 'image',
              url: v.imageUrl
            };
          });
        }
        
        if (!prod.media || prod.media.length === 0) {
          prod.media = [{ type: 'image', url: '/skincare_category.png' }]; // generic fallback
        }
        setProduct(prod);
      })
      .catch(err => {
        console.error('Failed to load product:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Cargando producto...</div>;
  }

  if (!product) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Producto no encontrado.</div>;
  }

  return (
    <div>
      <ProductDetailPage product={product} />
    </div>
  );
}
