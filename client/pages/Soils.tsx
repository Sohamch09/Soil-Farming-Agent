import { useEffect, useState } from "react";
import type { Soil } from "@shared/api";
import SoilCard from "@/components/Soil/SoilCard";
import { fetchSoils } from "@/services/firebase";
import { toast } from "sonner";

const FALLBACK_SOILS: Soil[] = [
  { id: "1", name: "Alluvial Soil", type: "Loam", description: "Rich in nutrients, excellent for a variety of crops.", suitableCrops: ["Wheat", "Sugarcane", "Rice"], imageUrl: null, createdAt: Date.now() },
  { id: "2", name: "Black Soil", type: "Clay", description: "High moisture retention, ideal for cotton and oilseeds.", suitableCrops: ["Cotton", "Soybean", "Sorghum"], imageUrl: null, createdAt: Date.now() },
  { id: "3", name: "Red Soil", type: "Sandy Loam", description: "Well-drained and warm, supports pulses and millets.", suitableCrops: ["Pulses", "Millets", "Groundnut"], imageUrl: null, createdAt: Date.now() },
];

function SkeletonCard() {
  return (
    <div className="rounded-lg overflow-hidden border animate-pulse">
      <div className="h-40 bg-muted"></div>
      <div className="p-4">
        <div className="h-5 w-1/3 bg-muted rounded mb-3"></div>
        <div className="h-4 w-3/4 bg-muted rounded mb-2"></div>
        <div className="h-4 w-1/2 bg-muted rounded"></div>
      </div>
    </div>
  );
}

export default function Soils() {
  const [soils, setSoils] = useState<Soil[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const s = await fetchSoils();
        if (!mounted) return;
        if (s && s.length) {
          setSoils(s);
        } else {
          // No data in Firestore - show fallback
          setSoils(FALLBACK_SOILS);
        }
      } catch (err: any) {
        if (!mounted) return;
        // show a user-facing toast and use fallback data
        toast.error("Failed to load soils — showing sample data.");
        setSoils(FALLBACK_SOILS);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold">Soil Details</h1>
      <p className="text-muted-foreground">Browse soils and view detailed information for each.</p>
      {loading ? (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : soils && soils.length > 0 ? (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {soils.map((s) => (
            <SoilCard key={s.id ?? s.name} soil={s} />
          ))}
        </div>
      ) : (
        <div className="mt-6 text-muted-foreground">No soils available.</div>
      )}
    </div>
  );
}
