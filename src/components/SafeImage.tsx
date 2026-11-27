import { useState } from 'react';
import { Croissant } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3ECE1] to-[#E8DCCB] text-[#6B5344] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Croissant className="w-8 h-8 mb-2 text-[#B5853B]" strokeWidth={1.5} />
        <span className="font-display text-sm font-medium text-[#2A1A12] line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
