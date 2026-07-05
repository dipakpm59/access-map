import React, { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import { Filter, MapPin, ShieldCheck, Star, Upload, UserRound } from "lucide-react";
import "./styles.css";

type Location = {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  ratings: Array<{
    rating: number;
    feature: { key: string; label: string };
  }>;
  reviews: Array<{ overallRating: number }>;
};

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

const fallbackLocations: Location[] = [
  {
    id: "demo-1",
    name: "Central Library",
    category: "Public Building",
    address: "100 Main Street",
    city: "Sample City",
    country: "USA",
    latitude: 40.7128,
    longitude: -74.006,
    ratings: [
      { rating: 5, feature: { key: "step_free", label: "Step-free entry" } },
      { rating: 4, feature: { key: "restroom", label: "Accessible restroom" } }
    ],
    reviews: [{ overallRating: 5 }, { overallRating: 4 }]
  },
  {
    id: "demo-2",
    name: "Riverside Cafe",
    category: "Cafe",
    address: "22 River Road",
    city: "Sample City",
    country: "USA",
    latitude: 40.718,
    longitude: -74.001,
    ratings: [
      { rating: 3, feature: { key: "ramp", label: "Ramp" } },
      { rating: 2, feature: { key: "restroom", label: "Accessible restroom" } }
    ],
    reviews: [{ overallRating: 3 }]
  }
];

function App() {
  const [locations, setLocations] = useState<Location[]>(fallbackLocations);
  const [feature, setFeature] = useState("all");
  const [selected, setSelected] = useState<Location | null>(fallbackLocations[0]);

  useEffect(() => {
    fetch(`${apiUrl}/locations`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => {
        if (Array.isArray(data.locations) && data.locations.length > 0) {
          setLocations(data.locations);
          setSelected(data.locations[0]);
        }
      })
      .catch(() => {
        setLocations(fallbackLocations);
      });
  }, []);

  const filteredLocations = useMemo(() => {
    if (feature === "all") {
      return locations;
    }

    return locations.filter((location) =>
      location.ratings.some((rating) => rating.feature.key === feature && rating.rating >= 4)
    );
  }, [feature, locations]);

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Location filters and results">
        <div className="brand">
          <MapPin aria-hidden="true" />
          <div>
            <h1>AccessMap</h1>
            <p>Trusted accessibility reports from people who visit in person.</p>
          </div>
        </div>

        <section className="toolbar" aria-label="Filters">
          <label>
            <Filter aria-hidden="true" />
            <span>Feature</span>
            <select value={feature} onChange={(event) => setFeature(event.target.value)}>
              <option value="all">All features</option>
              <option value="step_free">Step-free entry</option>
              <option value="ramp">Ramp</option>
              <option value="restroom">Accessible restroom</option>
              <option value="elevator">Elevator</option>
              <option value="braille">Braille signage</option>
            </select>
          </label>
        </section>

        <section className="result-list" aria-label="Locations">
          {filteredLocations.map((location) => (
            <button
              className={selected?.id === location.id ? "result active" : "result"}
              key={location.id}
              onClick={() => setSelected(location)}
            >
              <span>
                <strong>{location.name}</strong>
                <small>{location.category} · {location.city}</small>
              </span>
              <span className="score">
                <Star aria-hidden="true" />
                {averageRating(location)}
              </span>
            </button>
          ))}
        </section>
      </aside>

      <section className="map-panel" aria-label="Interactive map preview">
        <div className="map-grid">
          {filteredLocations.map((location, index) => (
            <button
              key={location.id}
              className={selected?.id === location.id ? "marker active" : "marker"}
              style={{
                left: `${28 + index * 32}%`,
                top: `${36 + (index % 2) * 18}%`
              }}
              onClick={() => setSelected(location)}
              aria-label={`Select ${location.name}`}
            >
              <MapPin aria-hidden="true" />
            </button>
          ))}
        </div>

        {selected && (
          <article className="detail-panel">
            <div>
              <p className="eyebrow">{selected.category}</p>
              <h2>{selected.name}</h2>
              <p>{selected.address}, {selected.city}</p>
            </div>
            <div className="feature-grid">
              {selected.ratings.map((rating) => (
                <span key={rating.feature.key}>
                  {rating.feature.label}
                  <strong>{rating.rating}/5</strong>
                </span>
              ))}
            </div>
            <div className="actions">
              <button><Upload aria-hidden="true" /> Add photo</button>
              <button><UserRound aria-hidden="true" /> Write review</button>
              <button><ShieldCheck aria-hidden="true" /> Report issue</button>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

function averageRating(location: Location) {
  if (location.reviews.length === 0) {
    return "New";
  }

  const sum = location.reviews.reduce((total, review) => total + review.overallRating, 0);
  return (sum / location.reviews.length).toFixed(1);
}

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
