import type { Props } from '../types/types';

const GlobalStyles = ({ children }: Props) => {
  return (
    <div className="min-h-screen bg-background text-text transition-colors duration-300 antialiased font-sans">
      {children}
    </div>
  );
};

export default GlobalStyles;
