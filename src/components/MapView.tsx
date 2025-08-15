'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapViewProps {
  places: {
    name: string;
    lat: number;
    lng: number;
  }[];
}

export default function MapView({ places }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN!;

    // Set initial center (z. B. München als Default)
    const center = places.length
      ? [places[0].lng, places[0].lat]
      : [11.5755, 48.1374];

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: center,
      zoom: 13,
      pitch: 45,
      bearing: -17.6,
      antialias: true,
    });

    // Add 3D buildings
    map.current.on('load', () => {
      if (!map.current) return;

      // Add markers
      places.forEach((place) => {
        new mapboxgl.Marker()
          .setLngLat([place.lng, place.lat])
          .setPopup(new mapboxgl.Popup().setText(place.name))
          .addTo(map.current!);
      });

      const layers = map.current.getStyle().layers;
      const labelLayerId = layers?.find(
        (layer) => layer.type === 'symbol' && (layer.layout as any)['text-field']
      )?.id;

      // Add 3D buildings
      map.current.addLayer(
        {
          id: 'add-3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          filter: ['==', 'extrude', 'true'],
          type: 'fill-extrusion',
          minzoom: 15,
          paint: {
            'fill-extrusion-color': '#aaa',
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.6,
          },
        },
        labelLayerId
      );
    });

    return () => {
      map.current?.remove();
    };
  }, [places]);

  return <div className="map-container" ref={mapContainer} />;
}
