import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SoilDetail from "./pages/SoilDetail";
import Soils from "./pages/Soils";

const queryClient = new QueryClient();

function Layout() {
  return (
    <div className="min-h-dvh flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/soils" element={<Soils />} />
            <Route path="/soils/:id" element={<SoilDetail />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export function mountApp(container?: HTMLElement | null) {
  const rootContainer = container ?? document.getElementById("root");
  if (!rootContainer) return;
  try {
    const anyContainer = rootContainer as any;
    const w = window as any;
    const existingRoot = anyContainer.__react_root || w.__react_root;
    if (existingRoot && typeof existingRoot.render === "function") {
      existingRoot.render(<App />);
      anyContainer.__react_root = existingRoot;
      w.__react_root = existingRoot;
      return;
    }
    // if existingRoot is present but not usable, unmount it for a clean slate
    if (existingRoot && typeof existingRoot.unmount === "function") {
      try { existingRoot.unmount(); } catch (e) { /* ignore */ }
    }
    const root = createRoot(rootContainer);
    anyContainer.__react_root = root;
    w.__react_root = root;
    root.render(<App />);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Render error:", err);
  }
}

// Export default App for tests and other imports
export default App;
