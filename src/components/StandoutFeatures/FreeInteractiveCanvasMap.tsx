import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Plus, Minus, Crosshair, ExternalLink, MapPin } from 'lucide-react';

export interface FreeMapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  badgeText?: string;
  color: string;
  icon?: string;
  onClick?: () => void;
}

interface FreeInteractiveCanvasMapProps {
  center: { lat: number; lng: number };
  zoom?: number;
  mapStyle?: 'roadmap' | 'satellite' | 'terrain';
  markers: FreeMapMarker[];
  selectedMarkerId?: string | null;
  userLocationLabel?: string;
  heightClassName?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Interactive Google-Maps-Styled Map Component built on 100% Free Open-Source Leaflet & Free Tile Layers.
 * Zero paid API keys, zero billing, works seamlessly across desktop & touch mobile viewports.
 */
export const FreeInteractiveCanvasMap: React.FC<FreeInteractiveCanvasMapProps> = ({
  center,
  zoom: initialZoom = 13,
  mapStyle = 'roadmap',
  markers,
  selectedMarkerId,
  userLocationLabel = 'Active Location',
  heightClassName = 'h-[460px] sm:h-[600px]'
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(initialZoom);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: initialZoom,
      zoomControl: false,
      attributionControl: false
    });

    tileLayerGroupRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });

    mapInstanceRef.current = map;

    // Ensure proper sizing inside responsive containers / modals
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update tile layer whenever mapStyle changes (Google Maps Roadmap, Satellite + Labels, or Terrain)
  useEffect(() => {
    const tileGroup = tileLayerGroupRef.current;
    if (!tileGroup) return;

    tileGroup.clearLayers();

    if (mapStyle === 'satellite') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      ).addTo(tileGroup);
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      ).addTo(tileGroup);
    } else if (mapStyle === 'terrain') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      ).addTo(tileGroup);
    } else {
      // Clean warm Google-Maps-like Roadmap tiles (Carto Voyager)
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        { subdomains: 'abcd', maxZoom: 20 }
      ).addTo(tileGroup);
    }
  }, [mapStyle]);

  // Smoothly pan/zoom when center or initialZoom prop updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([center.lat, center.lng], initialZoom, { duration: 0.65 });
  }, [center.lat, center.lng, initialZoom]);

  // Render pulsing Google-Blue "You are here" dot + soft 5km radius halo
  useEffect(() => {
    const userGroup = userLayerRef.current;
    if (!userGroup) return;

    userGroup.clearLayers();

    L.circle([center.lat, center.lng], {
      radius: 2500,
      color: '#4285F4',
      weight: 1.5,
      opacity: 0.35,
      fillColor: '#4285F4',
      fillOpacity: 0.06
    }).addTo(userGroup);

    const safeLabel = escapeHtml(userLocationLabel);
    const userIcon = L.divIcon({
      className: 'rakt-gmap-user-icon',
      iconSize: [180, 48],
      iconAnchor: [90, 14],
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;">
          <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
            <span style="position:absolute;width:28px;height:28px;border-radius:9999px;background:rgba(66,133,244,0.28);"></span>
            <span style="width:14px;height:14px;border-radius:9999px;background:#4285F4;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);position:relative;z-index:2;"></span>
          </div>
          <span style="margin-top:2px;padding:2px 8px;border-radius:9999px;background:rgba(15,23,42,0.88);color:#fff;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
            ${safeLabel}
          </span>
        </div>
      `
    });

    L.marker([center.lat, center.lng], { icon: userIcon, interactive: false }).addTo(userGroup);
  }, [center.lat, center.lng, userLocationLabel]);

  // Render Google-Maps-style Teardrop Pin Markers
  useEffect(() => {
    const markersGroup = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!markersGroup || !map) return;

    markersGroup.clearLayers();

    markers.forEach((m) => {
      const isSelected = selectedMarkerId === m.id;
      const safeTitle = escapeHtml(m.title);
      const safeBadge = m.badgeText ? escapeHtml(m.badgeText) : '';
      const safeIcon = escapeHtml(m.icon || '📍');
      const pinColor = isSelected ? '#B91C1C' : m.color || '#EA4335';

      const markerIcon = L.divIcon({
        className: 'rakt-gmap-marker-icon',
        iconSize: [160, 72],
        iconAnchor: [80, 68],
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;transform:${isSelected ? 'scale(1.12)' : 'scale(1)'};transition:transform 0.15s ease;">
            <div style="margin-bottom:3px;padding:2px 8px;border-radius:9999px;background:${isSelected ? '#B91C1C' : 'rgba(255,255,255,0.96)'};color:${isSelected ? '#ffffff' : '#0f172a'};border:1px solid ${isSelected ? '#ffffff' : '#cbd5e1'};font-size:10px;font-weight:800;white-space:nowrap;max-width:155px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 8px rgba(15,23,42,0.18);">
              ${safeBadge ? `<span style="color:${isSelected ? '#fecdd3' : '#e11d48'};margin-right:3px;">${safeBadge}</span>` : ''}${safeTitle}
            </div>
            <div style="position:relative;width:32px;height:40px;display:flex;align-items:center;justify-content:center;">
              <svg viewBox="0 0 32 40" width="32" height="40" style="filter:drop-shadow(0 3px 5px rgba(0,0,0,0.32));">
                <path d="M16 0C7.16 0 0 7.16 0 16c0 11.2 16 24 16 24s16-12.8 16-24C32 7.16 24.84 0 16 0z" fill="${pinColor}" stroke="#ffffff" stroke-width="2"/>
                <circle cx="16" cy="15" r="9.5" fill="#ffffff" fill-opacity="0.95"/>
              </svg>
              <span style="position:absolute;top:6px;font-size:13px;line-height:1;">${safeIcon}</span>
            </div>
          </div>
        `
      });

      const marker = L.marker([m.lat, m.lng], {
        icon: markerIcon,
        zIndexOffset: isSelected ? 1000 : 100
      });

      marker.on('click', () => {
        map.flyTo([m.lat, m.lng], Math.max(map.getZoom(), 14), { duration: 0.5 });
        m.onClick?.();
      });

      marker.addTo(markersGroup);
    });
  }, [markers, selectedMarkerId]);

  const googleMapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${center.lat.toFixed(5)},${center.lng.toFixed(5)}`;

  return (
    <div
      className={`relative w-full ${heightClassName} rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 select-none bg-[#e5e3df]`}
    >
      {/* Leaflet Google-Maps-Styled Interactive Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Google-Maps-Style Zoom & GPS Recenter Stack (Bottom Right) */}
      <div className="absolute bottom-5 right-3 sm:right-4 z-[400] flex flex-col gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-slate-200">
        <button
          type="button"
          onClick={() => mapInstanceRef.current?.zoomIn()}
          className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-slate-700 flex items-center justify-center transition"
          title="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapInstanceRef.current?.zoomOut()}
          className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-slate-700 flex items-center justify-center transition"
          title="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapInstanceRef.current?.flyTo([center.lat, center.lng], initialZoom, { duration: 0.6 })}
          className="w-8 h-8 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center transition"
          title="Recenter on Location"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Left: Direct Open in Google Maps Pill */}
      <div className="absolute bottom-3 left-3 sm:left-4 z-[400] flex items-center gap-1.5">
        <a
          href={googleMapsExternalUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 bg-white/95 hover:bg-white backdrop-blur-xs px-3 py-1.5 rounded-full border border-slate-200 shadow-md text-[11px] font-extrabold text-slate-800 hover:text-rose-700 transition"
        >
          <MapPin className="w-3.5 h-3.5 text-rose-600" />
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </a>
        <span className="hidden sm:inline-block bg-white/85 backdrop-blur-xs px-2.5 py-1 rounded-full border border-slate-200 text-[10px] font-semibold text-slate-500">
          Zoom {currentZoom}x
        </span>
      </div>
    </div>
  );
};
