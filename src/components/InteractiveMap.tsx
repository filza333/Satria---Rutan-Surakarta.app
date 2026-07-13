import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary, useAdvancedMarkerRef, InfoWindow } from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Compass, Route, Info, ExternalLink, RefreshCw } from 'lucide-react';

const API_KEY =
  (process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '').trim();
const hasValidKey = Boolean(API_KEY) && 
                    API_KEY !== 'YOUR_API_KEY' && 
                    API_KEY !== 'undefined' && 
                    API_KEY !== '' && 
                    API_KEY.startsWith('AIzaSy');

const RUTAN_COORDS = { lat: -7.561578392452399, lng: 110.82855527588049 };

interface RouteInfo {
  distance: string;
  duration: string;
}

function RouteDisplay({
  origin,
  destination,
  onRouteCalculated,
  onRouteFailed,
}: {
  origin: google.maps.LatLngLiteral;
  destination: google.maps.LatLngLiteral;
  onRouteCalculated: (info: RouteInfo) => void;
  onRouteFailed: (msg: string) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!routesLib || !map || !origin || !destination) return;

    // Clear previous polylines
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({ routes }) => {
        if (routes && routes[0]) {
          const newPolylines = routes[0].createPolylines();
          newPolylines.forEach((p) => {
            p.setOptions({
              strokeColor: '#C9A14A', // SATRIA Amber/Gold theme color
              strokeWeight: 6,
              strokeOpacity: 0.85,
            });
            p.setMap(map);
          });
          polylinesRef.current = newPolylines;

          if (routes[0].viewport) {
            map.fitBounds(routes[0].viewport);
          }

          const distanceMeters = routes[0].distanceMeters;
          const durationMillis = routes[0].durationMillis;
          
          const distance = distanceMeters
            ? `${(distanceMeters / 1000).toFixed(1)} km`
            : 'N/A';
          const duration = durationMillis
            ? `${Math.round(durationMillis / 60000)} menit`
            : 'N/A';
          onRouteCalculated({ distance, duration });
        } else {
          onRouteFailed('Rute tidak ditemukan antara lokasi terpilih.');
        }
      })
      .catch((err) => {
        console.error('Error computing route:', err);
        onRouteFailed('Terjadi kesalahan koneksi saat menghitung rute.');
      });

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [routesLib, map, origin.lat, origin.lng, destination.lat, destination.lng]);

  return null;
}

export default function InteractiveMap() {
  const [origin, setOrigin] = useState<google.maps.LatLngLiteral | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [rutanMarkerRef, rutanMarker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState<boolean>(true);
  const [showConfigHelp, setShowConfigHelp] = useState<boolean>(false);
  const [localSearchInput, setLocalSearchInput] = useState<string>('');

  if (!hasValidKey) {
    return (
      <div className="w-full h-[450px] bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden relative border border-navy-slate/20 shadow-xl transition-all duration-300">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15820.345686008688!2d110.825!3d-7.561!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7a166299cc194b%3A0xb7ce9ddae4ef1867!2sRumah%20Tahanan%20Negara%20Slamet%20Riyadi%20Surakarta!5e0!3m2!1sid!2sid!4v1718500000000!5m2!1sid!2sid"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen={true}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full"
          title="Peta Lokasi Rutan Kelas I Surakarta"
        />
      </div>
    );
  }

  const handleMapClick = (e: any) => {
    setErrorMsg(null);
    if (e.detail?.latLng) {
      setOrigin(e.detail.latLng);
    } else if (e.latLng) {
      const lat = typeof e.latLng.lat === 'function' ? e.latLng.lat() : e.latLng.lat;
      const lng = typeof e.latLng.lng === 'function' ? e.latLng.lng() : e.latLng.lng;
      setOrigin({ lat, lng });
    }
  };

  // Safe search and geocoding via standard window.google.maps
  const handleSearchSearchPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;

    setErrorMsg(null);
    setSearchLoading(true);

    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: searchText }, (results, status) => {
        setSearchLoading(false);
        if (status === 'OK' && results && results[0]?.geometry?.location) {
          const loc = results[0].geometry.location;
          const pos = { lat: loc.lat(), lng: loc.lng() };
          setOrigin(pos);
        } else {
          setErrorMsg('Lokasi tidak ditemukan. Harap spesifikasikan alamat atau nama tempat.');
        }
      });
    } catch (err) {
      setSearchLoading(false);
      setErrorMsg('Gagal terhubung dengan layanan pencarian Google.');
    }
  };

  const handleClearRoute = () => {
    setOrigin(null);
    setRouteInfo(null);
    setErrorMsg(null);
    setSearchText('');
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden relative border border-navy-slate/20">
      
      {/* Route Control Panel Overlay */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-col gap-2 pointer-events-none">
        
        {/* Search bar & controller */}
        <form 
          onSubmit={handleSearchSearchPlace}
          className="flex gap-1.5 w-full max-w-md bg-white/95 dark:bg-[#121c2a]/95 p-1.5 rounded-xl shadow-lg border border-navy-slate/20 pointer-events-auto shrink-0"
        >
          <input 
            type="text"
            placeholder="Ketik lokasi keberangkatan (Stasiun, Bandara, dsb)..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="flex-1 bg-transparent text-xs px-3 py-1.5 outline-none text-slate-800 dark:text-slate-100 font-medium"
          />
          <button 
            type="submit"
            disabled={searchLoading}
            className="bg-gold-primary hover:bg-gold-deep text-[#0B1F3A] px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow shrink-0 cursor-pointer disabled:opacity-50"
          >
            {searchLoading ? 'Mencari...' : 'Rute'}
          </button>
          
          {(origin || searchText) && (
            <button 
              type="button"
              onClick={handleClearRoute}
              className="px-2 text-slate-400 hover:text-red-500 transition-colors text-xs font-bold pointer-events-auto cursor-pointer"
              title="Reset Rute"
            >
              Reset
            </button>
          )}
        </form>

        {/* Warning messages */}
        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/90 text-red-700 dark:text-red-200 border border-red-200 text-[10.5px] p-2.5 rounded-lg shadow max-w-md pointer-events-auto font-medium flex items-center gap-1.5">
            <Info size={12} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Info Box: Selected Route details */}
        {routeInfo ? (
          <div className="bg-gradient-to-r from-[#0B1F3A] to-[#122A4F] text-white border border-[#C9A14A]/40 rounded-xl p-3.5 shadow-xl max-w-sm pointer-events-auto space-y-2 animate-fade-in">
            <div className="flex items-center gap-2">
              <Compass className="text-[#C9A14A] animate-spin-slow shrink-0" size={17} />
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#C9A14A]">Rute Aktif Terdeteksi</span>
                <h4 className="text-xs font-extrabold">Menuju Rutan Kelas I Surakarta</h4>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 bg-black/35 p-2 rounded-lg text-center">
              <div>
                <span className="block text-[9px] text-[#C9A14A] uppercase font-bold">Jalur Jarak</span>
                <span className="font-mono text-base font-black text-white">{routeInfo.distance}</span>
              </div>
              <div>
                <span className="block text-[9px] text-[#C9A14A] uppercase font-bold">Estimasi Waktu</span>
                <span className="font-mono text-base font-black text-white">{routeInfo.duration}</span>
              </div>
            </div>

            <a 
              href={`https://www.google.com/maps/dir/?api=1&origin=${origin?.lat},${origin?.lng}&destination=${RUTAN_COORDS.lat},${RUTAN_COORDS.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 w-full mt-1.5 py-1.5 bg-[#C9A14A] hover:bg-[#E2BF65] text-[#0B1F3A] rounded-lg text-[11px] font-black tracking-wide transition-all uppercase"
            >
              <span>Navigasi Seluler Google Maps</span>
              <ExternalLink size={11} />
            </a>
          </div>
        ) : (
          <div className="bg-white/95 dark:bg-[#121c2a]/95 text-slate-700 dark:text-slate-200 border border-navy-slate/15 p-2.5 rounded-lg shadow-md max-w-md pointer-events-auto text-[10.5px] font-medium flex items-center gap-1.5">
            <Navigation size={12} className="text-gold-deep shrink-0 animate-pulse" />
            <span>Klik di titik mana saja pada peta untuk rute otomatis langsung ke Rutan.</span>
          </div>
        )}
      </div>

      {/* Main Interactive Google Map Component */}
      <div className="flex-1 w-full h-[400px] relative">
        <APIProvider apiKey={API_KEY} version="weekly">
          <Map
            defaultCenter={RUTAN_COORDS}
            defaultZoom={15}
            mapId="DEMO_MAP_ID"
            onClick={handleMapClick}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {/* Destination Marker - Rutan Kelas I Surakarta */}
            <AdvancedMarker 
              ref={rutanMarkerRef}
              position={RUTAN_COORDS}
              onClick={() => setInfoOpen(true)}
              title="Rumah Tahanan Kelas I Surakarta"
            >
              <Pin background="#C9A14A" borderColor="#0B1F3A" glyphColor="#0B1F3A" scale={1.2} />
            </AdvancedMarker>

            {/* Source Origin Marker - Clipped User Input */}
            {origin && (
              <AdvancedMarker position={origin}>
                <Pin background="#2563EB" borderColor="#ffffff" glyphColor="#ffffff" scale={1.0} />
              </AdvancedMarker>
            )}

            {/* Standard Anchor InfoWindow for Rutan Details */}
            {infoOpen && (
              <InfoWindow anchor={rutanMarker} onCloseClick={() => setInfoOpen(false)}>
                <div className="p-1 min-w-[200px] text-slate-800">
                  <div className="flex items-center gap-1 mb-1 border-b border-slate-100 pb-1">
                    <MapPin size={13} className="text-gold-deep shrink-0" />
                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-[#0B1F3A]">Rutan Kelas I Surakarta</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-slate-600 mb-2 font-medium">
                    Jl. Brigjen Slamet Riyadi No.18, Kp. Baru, Kec. Ps. Kliwon, Kota Surakarta
                  </p>
                  <a 
                    href={`https://www.google.com/maps/dir/?api=1&destination=Rutan+Kelas+I+Surakarta`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-gold-deep hover:underline"
                  >
                    <span>Petunjuk Navigasi Utama</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
              </InfoWindow>
            )}

            {/* Background Polyline Calculation Engine */}
            {origin && (
              <RouteDisplay
                origin={origin}
                destination={RUTAN_COORDS}
                onRouteCalculated={(info) => setRouteInfo(info)}
                onRouteFailed={(msg) => setErrorMsg(msg)}
              />
            )}
          </Map>
        </APIProvider>
      </div>
    </div>
  );
}
