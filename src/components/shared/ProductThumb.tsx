import { Apple, Carrot, Droplet, Leaf, Milk, Package, TreePalm, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Product, ProductCategory } from '@/services/contracts/catalog';

const icons: Record<ProductCategory, LucideIcon> = {
  dates: TreePalm,
  vegetables: Carrot,
  fruits: Apple,
  dairy: Milk,
  honey: Droplet,
  herbs: Leaf,
  other: Package,
};

/** Product photo, or a neutral tile with the category icon when there is none. */
export function ProductThumb({ product, className }: { product: Pick<Product, 'imageUrl' | 'category'>; className?: string }) {
  const Icon = icons[product.category];
  return (
    <div className={cn('flex items-center justify-center overflow-hidden rounded-lg bg-gold-soft text-gold-deeper', className)}>
      {product.imageUrl ? (
        <img src={product.imageUrl} alt="" className="size-full object-cover" />
      ) : (
        <Icon size={24} aria-hidden="true" />
      )}
    </div>
  );
}
