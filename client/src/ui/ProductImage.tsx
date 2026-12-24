import Logo from './Logo';

const WEB_COPIES: Record<string, { src: string; srcSet: string }> = {
  '/modak.png': {
    src: '/modak.webp',
    srcSet: '/modak-160.webp 160w, /modak-640.webp 640w, /modak.webp 1080w',
  },
};

type ProductImageProps = {
  imageUrl: string | null;
  name: string;
  sizes: string;
  loading?: 'lazy' | 'eager';
  className?: string;
};

export default function ProductImage({
  imageUrl,
  name,
  sizes,
  loading = 'lazy',
  className = '',
}: ProductImageProps) {
  if (imageUrl)
    return (
      <img
        loading={loading}
        decoding="async"
        sizes={sizes}
        {...(WEB_COPIES[imageUrl] ?? { src: imageUrl })}
        alt={name}
        className={`h-full w-full bg-border/60 object-cover ${className}`}
      />
    );

  return (
    <div
      role="img"
      aria-label={name}
      className={`flex h-full w-full items-center justify-center bg-surface ${className}`}
    >
      <Logo alt="" className="h-1/2" />
    </div>
  );
}
