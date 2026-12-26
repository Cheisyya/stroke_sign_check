"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { KIND_LABEL, type NearbyFacility } from "@/lib/geo/facilities";
import { formatDistance, type LatLon } from "@/lib/geo/haversine";

const userIcon = L.divIcon({ className: "", html: '<div class="user-pin"></div>', iconSize: [18, 18] });

function facilityIcon(rank: number) {
  return L.divIcon({
    className: "",
    html: `<div class="facility-pin"><span>${rank}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -26],
  });
}

/** Tampilan awal sebelum lokasi dipilih: seluruh Indonesia. */
const INDONESIA_BOUNDS = L.latLngBounds([-11, 95], [6, 141]);

function FitToResults({ origin, facilities }: { origin: LatLon | null; facilities: NearbyFacility[] }) {
  const map = useMap();

  useEffect(() => {
    if (!origin) {
      map.fitBounds(INDONESIA_BOUNDS);
      return;
    }
    const points = [origin, ...facilities].map((p) => L.latLng(p.lat, p.lon));
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
  }, [map, origin, facilities]);

  return null;
}

type FacilityMapProps = {
  origin: LatLon | null;
  facilities: NearbyFacility[];
  onOriginChange: (origin: LatLon) => void;
};

export default function FacilityMap({ origin, facilities, onOriginChange }: FacilityMapProps) {
  const userEvents = useMemo(
    () => ({
      dragend(event: L.DragEndEvent) {
        const { lat, lng } = (event.target as L.Marker).getLatLng();
        onOriginChange({ lat, lon: lng });
      },
    }),
    [onOriginChange],
  );

  return (
    <MapContainer
      bounds={INDONESIA_BOUNDS}
      scrollWheelZoom={false}
      // Di layar sentuh, satu jari dipakai untuk menggulir halaman, bukan menggeser peta.
      dragging={!L.Browser.mobile}
      className="size-full"
    >
      {/* Ubin OSM wajib mencantumkan atribusi sesuai kebijakan penggunaannya. */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {origin && (
        <Marker position={[origin.lat, origin.lon]} icon={userIcon} draggable eventHandlers={userEvents}>
          <Popup>Lokasi Anda. Geser titik ini bila kurang tepat.</Popup>
        </Marker>
      )}
      {facilities.map((facility, index) => (
        <Marker key={facility.id} position={[facility.lat, facility.lon]} icon={facilityIcon(index + 1)}>
          <Popup>
            <strong>{facility.name}</strong>
            <br />
            {KIND_LABEL[facility.kind]} · {formatDistance(facility.distanceKm)}
          </Popup>
        </Marker>
      ))}
      <FitToResults origin={origin} facilities={facilities} />
    </MapContainer>
  );
}
