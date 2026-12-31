import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

const icon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

function TripMap({ points }) {
  const box = useRef(null);

  useEffect(() => {
    const map = L.map(box.current);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    points.forEach((p, i) => {
      const text = document.createElement("span");
      text.textContent = `${i + 1}. ${p.name}`;
      L.marker([p.lat, p.lng], { icon }).bindPopup(text).addTo(map);
    });
    map.fitBounds(points.map((p) => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 15 });

    return () => map.remove();
  }, [points]);

  return <div id="map" ref={box} />;
}

export default TripMap;
