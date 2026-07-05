import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export type MapLocation = {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
};

type AccessMapProps<TLocation extends MapLocation> = {
  locations: TLocation[];
  selectedLocation: TLocation | null;
  onSelectLocation: (location: TLocation) => void;
};

const kathmanduCenter: [number, number] = [27.7172, 85.324];

export default function AccessMap<TLocation extends MapLocation>({
  locations,
  selectedLocation,
  onSelectLocation
}: AccessMapProps<TLocation>) {
  return (
    <MapContainer
      center={kathmanduCenter}
      zoom={13}
      scrollWheelZoom
      className="leaflet-map"
      aria-label="OpenStreetMap showing accessible locations in Kathmandu"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <SelectedLocationSync selectedLocation={selectedLocation} />
      {locations.map((location) => (
        <CircleMarker
          key={location.id}
          center={[location.latitude, location.longitude]}
          pathOptions={{
            color: selectedLocation?.id === location.id ? "#d14d2f" : "#1a7f64",
            fillColor: selectedLocation?.id === location.id ? "#d14d2f" : "#1a7f64",
            fillOpacity: 0.88,
            weight: 3
          }}
          radius={selectedLocation?.id === location.id ? 12 : 9}
          eventHandlers={{
            click: () => onSelectLocation(location)
          }}
        >
          <Popup>
            <strong>{location.name}</strong>
            <br />
            {location.category}
            <br />
            {location.address}, {location.city}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}

type SelectedLocationSyncProps = {
  selectedLocation: MapLocation | null;
};

function SelectedLocationSync({ selectedLocation }: SelectedLocationSyncProps) {
  const map = useMap();

  useEffect(() => {
    if (selectedLocation) {
      map.panTo([selectedLocation.latitude, selectedLocation.longitude], {
        animate: true,
        duration: 0.5
      });
    }
  }, [map, selectedLocation]);

  return null;
}
