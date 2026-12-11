import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useStore } from "./store";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Placeholder } from "./pages/Placeholder";
import { CoverDetails, ExtrasCategory, ExtrasUsage, ProductDetails } from "./pages/Cover";
import { ClaimSummary, ClaimsHistory, MakeAClaim, ReviewDocument } from "./pages/Claims";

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
        <Route path="/cover" element={<CoverDetails />} />
        <Route path="/cover/hospital" element={<ProductDetails type="hospital" />} />
        <Route path="/cover/extras-cover" element={<ProductDetails type="extras" />} />
        <Route path="/extras" element={<ExtrasUsage />} />
        <Route path="/extras/:id" element={<ExtrasCategory />} />
        <Route path="/claim" element={<MakeAClaim />} />
        <Route path="/claim/review" element={<ReviewDocument />} />
        <Route path="/claims" element={<ClaimsHistory />} />
        <Route path="/claims/:id" element={<ClaimSummary />} />
        <Route path="*" element={<Placeholder />} />
      </Routes>
    </>
  );
}
