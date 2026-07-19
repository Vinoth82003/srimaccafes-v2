'use client';

export interface ProductVariant {
  id: string;
  size: string;
  pricePaise: number;
  inStock: boolean;
  capacityMl: number;
}

interface VariantSelectorProps<T extends ProductVariant> {
  variants: T[];
  selectedId: string;
  onSelect: (variant: T) => void;
  label: string;
  mlLabel: string;
}

export function VariantSelector<T extends ProductVariant>({
  variants,
  selectedId,
  onSelect,
  label,
  mlLabel,
}: VariantSelectorProps<T>) {
  return (
    <div>
      <h3 className="text-sm font-medium text-foreground mb-3">{label}</h3>
      <div className="flex flex-wrap gap-3">
        {variants.map((variant) => (
          <button
            key={variant.id}
            onClick={() => onSelect(variant)}
            disabled={!variant.inStock}
            aria-pressed={selectedId === variant.id}
            className={`px-4 py-2 rounded-md border transition-colors ${
              selectedId === variant.id
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-border hover:border-muted-foreground'
            } ${!variant.inStock ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="text-sm font-medium">{variant.size}</div>
            <div className="text-xs text-muted-foreground">
              {variant.capacityMl}
              {mlLabel}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
