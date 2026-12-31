import { useEffect, useLayoutEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Explore from "./pages/Explore";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import NotFound from "./pages/NotFound";
import PlanDetails from "./pages/PlanDetails";
import Results from "./pages/Results";
import SavedPlans from "./pages/SavedPlans";

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

function App() {
  const [storageError, setStorageError] = useState("");
  const [saved, setSaved] = useState(() => {
    try {
      const stored = JSON.parse(
        window.localStorage.getItem("afterplan:saved") || "[]",
      );
      const live = JSON.parse(
        window.localStorage.getItem("afterplan:saved-places") || "[]",
      );
      if (!Array.isArray(stored) || !Array.isArray(live)) throw new Error("Invalid saved outings data");
      return { ids: stored, live };
    } catch (error) {
      console.error("Could not read saved outings:", error);
      return { ids: [], live: [], readError: true };
    }
  });

  useEffect(() => {
    if (saved.readError) {
      setStorageError("Saved outings could not be read from this browser.");
      return;
    }
    try {
      window.localStorage.setItem("afterplan:saved-places", JSON.stringify(saved.live));
      window.localStorage.setItem("afterplan:saved", JSON.stringify(saved.ids));
      setStorageError("");
    } catch (error) {
      console.error("Could not save outings:", error);
      setStorageError("Your saved outings could not be stored in this browser.");
    }
  }, [saved]);

  const toggleSavedPlan = (plan) => {
    setSaved((current) => {
      if (current.readError) return current;
      const isSaved = current.ids.includes(plan.id);
      return {
        ids: isSaved ? current.ids.filter((id) => id !== plan.id) : [...current.ids, plan.id],
        live: isSaved
          ? current.live.filter((item) => item.id !== plan.id)
          : plan.source === "live" || plan.source === "explore" ? [...current.live.filter((item) => item.id !== plan.id), plan] : current.live,
      };
    });
  };

  const savedPlanIds = saved.ids;
  return (
    <BrowserRouter>
      <ScrollToTop />
      {storageError && <p role="alert" className="px-5 py-2 text-center text-sm text-red-600">{storageError}</p>}
      <Routes>
        <Route
          path="/"
          element={
            <Home savedPlanIds={savedPlanIds} onToggleSaved={toggleSavedPlan} />
          }
        />
        <Route path="/explore" element={<Explore />} />
        <Route
          path="/results"
          element={
            <Results
              savedPlanIds={savedPlanIds}
              onToggleSaved={toggleSavedPlan}
            />
          }
        />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route
          path="/plans/:id"
          element={
            <PlanDetails
              savedPlanIds={savedPlanIds}
              savedLivePlans={saved.live}
              onToggleSaved={toggleSavedPlan}
            />
          }
        />
        <Route
          path="/saved"
          element={
            <SavedPlans
              savedPlanIds={savedPlanIds}
              savedLivePlans={saved.live}
              onToggleSaved={toggleSavedPlan}
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
