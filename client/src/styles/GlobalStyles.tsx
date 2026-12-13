import type { Props } from '../types/types';

const GlobalStyles = ({ children }: Props) => {
  return (
    <div className="min-h-screen bg-base text-primary transition-colors duration-300 antialiased font-sans">
      {children}
    </div>
  );
};

export default GlobalStyles;
