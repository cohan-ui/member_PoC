import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useStore } from "./store";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Placeholder } from "./pages/Placeholder";

export function App() {
  const { db, member, error } = useStore();
  const { pathname } = useLocation();
  // Each screen starts at the top rather than inheriting the previous screen's scroll position.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (!db) return <div className="splash" role="status">{error ? `Something went wrong: ${error}` : "Loading…"}</div>;
  if (!member) return <Routes><Route path="*" element={<Login />} /></Routes>;
  return (
    <>
      {error && <div className="toast" role="alert">{error}</div>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Placeholder />} />
      </Routes>
    </>
  );
}
