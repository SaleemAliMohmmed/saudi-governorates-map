import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

const SAUDI_BOUNDS = [
  [16.2, 34.4],
  [32.3, 55.8],
];

const STYLE = {
  hidden: { fillColor: "#fbfaf7", fillOpacity: 0.92, color: "#c9c3b6", weight: 0.7, opacity: 1 },
  missed: { fillColor: "#e5484d", fillOpacity: 0.28, color: "#d1393e", weight: 0.9, opacity: 1, dashArray: "3 3" },
};
const foundStyle = (color) => ({ fillColor: color, fillOpacity: 0.78, color: "#ffffff", weight: 0.9, opacity: 1, dashArray: null });

// Rough on-screen size of a governorate in degrees², used to decide when its label fits.
const bboxArea = (layer) => {
  const b = layer.getBounds();
  return (b.getEast() - b.getWest()) * (b.getNorth() - b.getSouth());
};
const minAreaForZoom = (z) => (z < 4.5 ? 12 : z < 5.5 ? 3 : z < 6.5 ? 0.6 : z < 7.5 ? 0.12 : 0);

function ZoomWatcher({ onZoom }) {
  const map = useMapEvents({ zoomend: (e) => onZoom(e.target.getZoom()) });
  useEffect(() => onZoom(map.getZoom()), [map, onZoom]);
  return null;
}

function FlyController({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyToBounds(target.bounds, { padding: [40, 40], duration: 0.8, maxZoom: target.maxZoom ?? 8 });
  }, [target, map]);
  return null;
}

export default function GameMap({ data, foundSet, revealed, lastFound, flyTarget }) {
  const layersRef = useRef(new Map());
  const areaRef = useRef(new Map());
  const stateRef = useRef({ foundSet, revealed });
  stateRef.current = { foundSet, revealed };
  const [zoom, setZoom] = useState(5);
  const [ready, setReady] = useState(false);

  const styleFor = (p) => {
    const { foundSet: fs, revealed: rv } = stateRef.current;
    if (fs.has(p.id)) return foundStyle(data.regionById.get(p.region).color);
    return rv ? STYLE.missed : STYLE.hidden;
  };

  const onEachGov = (feature, layer) => {
    const p = feature.properties;
    layersRef.current.set(p.id, layer);
    areaRef.current.set(p.id, bboxArea(layer));
    layer.bindTooltip(
      () => {
        const { foundSet: fs, revealed: rv } = stateRef.current;
        const region = data.regionById.get(p.region).name;
        if (fs.has(p.id) || rv) return `<div class="gt-name">${p.name}</div><div class="gt-region">${region}</div>`;
        return `<div class="gt-name gt-unknown">محافظة لم تُكتشف بعد</div><div class="gt-region">${region}</div>`;
      },
      { sticky: true, direction: "top", className: "gov-tooltip", offset: [0, -8] }
    );
    layer.on({
      mouseover: () => layer.setStyle({ weight: 2, color: "#1c1b18" }),
      mouseout: () => layer.setStyle(styleFor(p)),
    });
  };

  // GeoJSON children create their layers during render, so they exist by the time this runs.
  useEffect(() => setReady(true), []);

  // Restyle when the found set / reveal state changes.
  useEffect(() => {
    for (const [id, layer] of layersRef.current) layer.setStyle(styleFor(data.byId.get(id)));
  }, [foundSet, revealed, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pulse the latest find.
  useEffect(() => {
    if (!lastFound) return;
    const layer = layersRef.current.get(lastFound.id);
    if (!layer) return;
    layer.bringToFront();
    layer.setStyle({ weight: 3.5, color: "#1c1b18" });
    const t = setTimeout(() => layer.setStyle(styleFor(data.byId.get(lastFound.id))), 1400);
    return () => clearTimeout(t);
  }, [lastFound]); // eslint-disable-line react-hooks/exhaustive-deps

  const labels = useMemo(() => {
    const min = minAreaForZoom(zoom);
    return data.governorates.features
      .map((f) => f.properties)
      .filter((p) => (foundSet.has(p.id) || revealed) && (areaRef.current.get(p.id) ?? 0) >= min)
      .map((p) => ({ ...p, missed: !foundSet.has(p.id) }));
  }, [data, foundSet, revealed, zoom, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MapContainer
      bounds={SAUDI_BOUNDS}
      maxBounds={[
        [10, 28],
        [38, 62],
      ]}
      minZoom={4}
      maxZoom={10}
      zoomSnap={0.5}
      className="game-map"
      attributionControl={true}
    >
      <TileLayer
        attribution='Tiles &copy; Esri · حدود: <a href="https://www.geoboundaries.org">geoBoundaries</a> / &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        maxNativeZoom={16}
      />
      <ZoomWatcher onZoom={setZoom} />
      <FlyController target={flyTarget} />
      <GeoJSON data={data.governorates} style={(f) => styleFor(f.properties)} onEachFeature={onEachGov} />
      <GeoJSON
        data={data.regions}
        interactive={false}
        style={{ fill: false, color: "#5c574c", weight: 1.6, opacity: 0.9 }}
      />
      <GeoJSON
        data={data.country}
        interactive={false}
        style={{ fill: false, color: "#2a2823", weight: 2.4, opacity: 1 }}
      />
      {labels.map((p) => (
        <Marker
          key={p.id + (p.missed ? "-m" : "")}
          position={[p.label[1], p.label[0]]}
          interactive={false}
          keyboard={false}
          icon={L.divIcon({
            className: "gov-label-wrap",
            html: `<span class="gov-label${p.missed ? " gov-label--missed" : ""}">${p.name}</span>`,
            iconSize: [0, 0],
          })}
        />
      ))}
    </MapContainer>
  );
}
