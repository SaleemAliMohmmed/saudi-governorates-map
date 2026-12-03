import { useEffect, useState } from "react";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const load = (f) =>
  fetch(`${base}/data/${f}`).then((r) => {
    if (!r.ok) throw new Error(`تعذّر تحميل ${f}`);
    return r.json();
  });

// Loads governorate polygons, dissolved region/country outlines and region metadata.
export function useGameData() {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    Promise.all([
      load("governorates.json"),
      load("regions.json"),
      load("country.json"),
      load("regions-meta.json"),
    ])
      .then(([governorates, regions, country, regionsMeta]) => {
        const byId = new Map();
        const keyIndex = new Map();
        for (const f of governorates.features) {
          byId.set(f.properties.id, f.properties);
          for (const k of f.properties.keys) keyIndex.set(k, f.properties.id);
        }
        const regionById = new Map(regionsMeta.map((r) => [r.id, r]));
        setState({
          data: { governorates, regions, country, regionsMeta, regionById, byId, keyIndex },
          error: null,
        });
      })
      .catch((error) => setState({ data: null, error }));
  }, []);

  return state;
}
