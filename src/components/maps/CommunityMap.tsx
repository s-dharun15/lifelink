"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Circle, Popup, useMap } from "react-leaflet";

export interface MapItem {
  id: string;
  title: string;
  category: string;
  district: string;
  serviceArea: string;
  urgency: string;
  lat: number;
  lng: number;
  type: "request" | "organization";
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 11);
  }, [center, map]);
  return null;
}

export default function CommunityMap({
  items,
  center,
}: {
  items: MapItem[];
  center: [number, number];
}) {
  return (
    <div className="h-[460px] w-full rounded-2xl overflow-hidden border border-[#E7EDF4] z-0 relative">
      <MapContainer center={center} zoom={11} scrollWheelZoom={false} className="h-full w-full z-0">
        <RecenterMap center={center} />
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {items.map((item) => {
          const isOrg = item.type === "organization";
          const color = isOrg
            ? "#101D32"
            : item.urgency === "critical" || item.urgency === "high"
            ? "#E11D48"
            : "#13B8A6";

          return (
            <Circle
              key={item.id}
              center={[item.lat, item.lng]}
              radius={1400} // 1.4km privacy-preserving general service zone
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.22,
                weight: 2,
              }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-[#0D9488] uppercase">{item.category}</span>
                  <p className="font-bold text-[#101D32] text-sm">{item.title}</p>
                  <p className="text-[#5A6B82]">
                    {item.serviceArea}, {item.district}
                  </p>
                  <a
                    href={isOrg ? "/organizations" : `/requests/${item.id}`}
                    className="inline-block pt-1 font-semibold text-[#0D9488] underline"
                  >
                    {isOrg ? "View Verified NGO →" : "View & Offer Help →"}
                  </a>
                </div>
              </Popup>
            </Circle>
          );
        })}
      </MapContainer>
    </div>
  );
}
