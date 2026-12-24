import { useEffect, useRef } from 'react';
import { divIcon, type Marker as LeafletMarker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';

import type { Coordinates } from '../../types/types';
import { STORE_LOCATION } from '../../utils/store';

type AddressMapProps = {
  location: Coordinates | null;
  maxDistanceKm?: number;
  onChange: (location: Coordinates) => void;
};

const PIN_ZOOM = 16;

const pinIcon = divIcon({
  className: '',
  iconSize: [36, 44],
  iconAnchor: [18, 42],
  html: '<svg viewBox="0 0 36 44" width="36" height="44"><path d="M18 42C18 42 33 26 33 16A15 15 0 1 0 3 16C3 26 18 42 18 42Z" fill="#c21e81" stroke="#ffffff" stroke-width="2"/><circle cx="18" cy="16" r="5.5" fill="#ffffff"/></svg>',
});

function ClickHandler({ onChange }: Pick<AddressMapProps, 'onChange'>) {
  useMapEvents({
    click: ({ latlng }) => {
      const { lat, lng } = latlng.wrap();
      onChange({ latitude: lat, longitude: lng });
    },
  });

  return null;
}

function KeepPinInView({ location }: Pick<AddressMapProps, 'location'>) {
  const map = useMap();

  useEffect(() => {
    if (!location) return;

    const position: [number, number] = [location.latitude, location.longitude];

    if (!map.getBounds().contains(position))
      map.setView(position, Math.max(map.getZoom(), PIN_ZOOM));
  }, [map, location]);

  return null;
}

export default function AddressMap({
  location,
  maxDistanceKm,
  onChange,
}: AddressMapProps) {
  const markerRef = useRef<LeafletMarker>(null);
  const center = location ?? STORE_LOCATION;

  return (
    <MapContainer
      center={[center.latitude, center.longitude]}
      zoom={location ? PIN_ZOOM : 12}
      className="isolate h-64 w-full rounded-2xl border border-border sm:h-72"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {maxDistanceKm && (
        <Circle
          center={[STORE_LOCATION.latitude, STORE_LOCATION.longitude]}
          radius={maxDistanceKm * 1000}
          interactive={false}
          pathOptions={{ color: '#c21e81', weight: 2, fillOpacity: 0.04 }}
        />
      )}
      <ClickHandler onChange={onChange} />
      <KeepPinInView location={location} />
      {location && (
        <Marker
          ref={markerRef}
          position={[location.latitude, location.longitude]}
          icon={pinIcon}
          draggable
          alt="Your delivery location"
          eventHandlers={{
            dragend: () => {
              const position = markerRef.current?.getLatLng().wrap();
              if (position)
                onChange({ latitude: position.lat, longitude: position.lng });
            },
          }}
        />
      )}
    </MapContainer>
  );
}
