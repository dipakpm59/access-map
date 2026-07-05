import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, Route, Routes } from "react-router-dom";
import { Filter, MapPin, ShieldCheck, Star, Upload, UserRound } from "lucide-react";
import Login from "./pages/Login";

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

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}

function AppLayout() {
  return (
    <div className="route-shell">
      <header className="topbar">
        <NavLink className="topbar-brand" to="/" aria-label="AccessMap home">
          <MapPin aria-hidden="true" />
          <span>AccessMap</span>
        </NavLink>
        <nav aria-label="Primary navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/login">Login</NavLink>
          <NavLink to="/register">Register</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}

function Home() {
  const [locations, setLocations] = useState<Location[]>(fallbackLocations);
  const [feature, setFeature] = useState("all");
  const [selected, setSelected] = useState<Location | null>(fallbackLocations[0]);

  useEffect(() => {
    fetch(`${apiUrl}/locations`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data: { locations?: Location[] }) => {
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

function Register() {
  return (
    <AuthPage
      title="Register"
      subtitle="Create an account to help verify accessibility information in your city."
      actionLabel="Create account"
      fields={[
        { id: "name", label: "Name", type: "text", autoComplete: "name" },
        { id: "email", label: "Email", type: "email", autoComplete: "email" },
        { id: "password", label: "Password", type: "password", autoComplete: "new-password" }
      ]}
    />
  );
}

function Profile() {
  return (
    <main className="page-shell">
      <section className="page-panel">
        <p className="eyebrow">Profile</p>
        <h1>Your contributions</h1>
        <p className="page-copy">
          Profile data will appear here after authentication is connected to the frontend.
          This route is ready for saved reviews, uploaded photos, helpful votes, and account settings.
        </p>
      </section>
    </main>
  );
}

type AuthField = {
  id: string;
  label: string;
  type: "email" | "password" | "text";
  autoComplete: string;
};

type AuthPageProps = {
  title: string;
  subtitle: string;
  actionLabel: string;
  fields: AuthField[];
};

function AuthPage({ title, subtitle, actionLabel, fields }: AuthPageProps) {
  return (
    <main className="page-shell">
      <form className="auth-form">
        <div>
          <p className="eyebrow">Account</p>
          <h1>{title}</h1>
          <p className="page-copy">{subtitle}</p>
        </div>
        {fields.map((field) => (
          <label key={field.id}>
            <span>{field.label}</span>
            <input id={field.id} name={field.id} type={field.type} autoComplete={field.autoComplete} />
          </label>
        ))}
        <button type="submit">{actionLabel}</button>
      </form>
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
