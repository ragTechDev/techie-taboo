import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Each page is its own chunk, so a visitor only downloads the code for the
// page they open (not the print and export tools used by the other pages).
const CardGenerator = lazy(() =>
  import("@/pages/CardGenerator").then((m) => ({ default: m.CardGenerator })),
);
const Manufacturer = lazy(() => import("@/pages/Manufacturer"));
const Packaging = lazy(() =>
  import("@/pages/Packaging").then((m) => ({ default: m.Packaging })),
);
const GlossaryGenerator = lazy(() =>
  import("@/pages/GlossaryGenerator").then((m) => ({
    default: m.GlossaryGenerator,
  })),
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-4">Loading…</div>}>
        <Routes>
          <Route path="/" element={<CardGenerator />} />
          <Route path="/manufacturer" element={<Manufacturer />} />
          <Route path="/packaging" element={<Packaging />} />
          <Route path="/glossary" element={<GlossaryGenerator />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
