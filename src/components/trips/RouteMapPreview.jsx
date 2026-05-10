import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Info } from 'lucide-react';

// Fix for Leaflet default icon issues in Vite/React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function RouteMapPreview({ stops = [] }) {
  // Default to a central location if no stops (e.g., Kyoto or user current)
  const defaultCenter = [35.0116, 135.7681]; 
  const center = stops.length > 0 ? [stops[0].lat, stops[0].lng] : defaultCenter;

  return (
    <div className="card flex flex-col overflow-hidden border-slate-200 dark:border-slate-800 shadow-xl lg:sticky lg:top-24">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
            <MapPin className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white">Live Route Map</h3>
        </div>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">
          Real-time interactive preview using OpenStreetMap.
        </p>
      </div>

      {/* Map Content */}
      <div className="h-[350px] relative bg-slate-100 dark:bg-slate-900 overflow-hidden border-b border-slate-100 dark:border-slate-800">
        <MapContainer 
          center={center} 
          zoom={13} 
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            className="map-tiles"
          />
          <MapRecenter center={center} />
          {stops.map((stop, idx) => (
            <Marker key={idx} position={[stop.lat, stop.lng]}>
              <Popup>
                <div className="text-sm font-medium">{stop.name}</div>
                {stop.description && <div className="text-xs text-slate-500">{stop.description}</div>}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Footer Info */}
      <div className="p-4 bg-slate-50 dark:bg-slate-800/30">
        <div className="flex items-start gap-3">
          <Info className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {stops.length > 0 
              ? `Displaying ${stops.length} locations from your itinerary. You can drag and zoom to explore.`
              : "Add locations to your itinerary to see them visualized on the map. We use OpenStreetMap for reliable global coverage."
            }
          </p>
        </div>
      </div>
    </div>
  );
}
