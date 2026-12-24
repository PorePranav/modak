import { STORE_NAME } from '../utils/store';

const WEB_COPY_URL = '/logo-square.webp';
const SIZE = 170;

type LogoProps = {
  className?: string;
  alt?: string;
};

export default function Logo({
  className = 'h-16',
  alt = STORE_NAME,
}: LogoProps) {
  return (
    <img
      src={WEB_COPY_URL}
      width={SIZE}
      height={SIZE}
      alt={alt}
      className={`w-auto object-contain font-extrabold text-primary ${className}`}
    />
  );
}
