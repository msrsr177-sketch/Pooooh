import React, { useState } from 'react';

// In-memory cache so navigating back to tabs never re-pulses or re-fades already loaded images
const loadedSrcCache = new Set<string>();

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export const LazyImage: React.FC<LazyImageProps> = React.memo(({ src, alt, className, priority = false }) => {
  const [isLoaded, setIsLoaded] = useState<boolean>(() => Boolean(src && loadedSrcCache.has(src)));

  const handleLoad = () => {
    if (src) loadedSrcCache.add(src);
    setIsLoaded(true);
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {!isLoaded && (
        <div className="absolute inset-0 bg-slate-900/45 animate-pulse pointer-events-none" />
      )}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={handleLoad}
        onError={() => setIsLoaded(true)}
        className={`${className || ''} ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'} transition-[opacity,transform] duration-200 will-change-transform`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
});
