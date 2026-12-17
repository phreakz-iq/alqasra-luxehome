import { Link } from "@tanstack/react-router";
import type { Product } from "@/data/products";
import { useLang } from "@/i18n/LanguageContext";

export function ProductCard({ product }: { product: Product }) {
  const { pick, t } = useLang();
  return (
    <Link to="/products/$id" params={{ id: product.id }} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        <img
          src={product.images[0]}
          alt={pick(product.name)}
          loading="lazy"
          width={800}
          height={1000}
          className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
        />
        {product.isNew && (
          <span className="absolute start-3 top-3 bg-background/90 px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-foreground">
            {t.products.new}
          </span>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-xl leading-snug text-foreground">{pick(product.name)}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{pick(product.material)}</p>
      </div>
    </Link>
  );
}
