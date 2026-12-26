import { useState } from 'react';
import toast from 'react-hot-toast';

import type { Coordinates } from '../types/types';

export function useCurrentLocation(onLocated: (location: Coordinates) => void) {
  const [isLocating, setIsLocating] = useState(false);

  function locate() {
    if (!navigator.geolocation) {
      toast.error('Your browser cannot share your location. Tap the map');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onLocated({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setIsLocating(false);
      },
      () => {
        toast.error('We could not get your location. Tap the map instead');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return { locate, isLocating };
}
