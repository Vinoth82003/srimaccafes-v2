import { formatPrice, formatPriceRange } from '@/lib/format';

interface PriceDisplayProps {
  pricePaise: number;
  highPricePaise?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-2xl',
  xl: 'text-3xl',
};

export function PriceDisplay({
  pricePaise,
  highPricePaise,
  size = 'md',
  className = '',
}: PriceDisplayProps) {
  const text =
    typeof highPricePaise === 'number' && highPricePaise !== pricePaise
      ? formatPriceRange(pricePaise, highPricePaise)
      : formatPrice(pricePaise);

  return (
    <span className={`font-bold text-primary-600 ${sizeMap[size]} ${className}`}>{text}</span>
  );
}
