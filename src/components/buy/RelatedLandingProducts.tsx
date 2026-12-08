import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { getProductImage, loadProductImage } from "@/utils/productImages";
import type { ProductLandingEntry } from "@/data/productLandingRegistry";

const RelatedCard = ({ item }: { item: ProductLandingEntry }) => {
  const [src, setSrc] = useState(() => getProductImage(item.id));

  useEffect(() => {
    let alive = true;
    loadProductImage(item.id).then((s) => alive && setSrc(s));
    return () => {
      alive = false;
    };
  }, [item.id]);

  return (
    <Link to={new URL(item.canonicalUrl).pathname} className="group block">
      <Card className="h-full transition-colors group-hover:border-primary/60">
        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
          <img
            src={src}
            alt={`${item.displayName} research peptide vial`}
            width={160}
            height={160}
            loading="lazy"
            decoding="async"
            className="w-28 h-28 object-contain brightness-110 contrast-125 saturate-110"
          />
          <p className="text-sm font-medium text-foreground line-clamp-2">
            {item.displayName}
          </p>
          <p className="text-sm text-muted-foreground">{item.priceLabel}</p>
        </CardContent>
      </Card>
    </Link>
  );
};

/** Lazy-loaded related-product grid for /buy/:slug landing pages. */
export default function RelatedLandingProducts({
  items,
}: {
  items: ProductLandingEntry[];
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item) => (
        <RelatedCard key={item.id} item={item} />
      ))}
    </div>
  );
}
