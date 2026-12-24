import { useNavigation } from 'react-router-dom';

export default function NavigationProgress() {
  const { state } = useNavigation();

  if (state === 'idle') return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left animate-progress bg-accent"
    />
  );
}
