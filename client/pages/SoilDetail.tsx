import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { Soil, Distributor } from "@shared/api";
import { fetchSoils, fetchDistributors } from "@/services/firebase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const FALLBACK_SOILS: Soil[] = [
  { id: "1", name: "Alluvial Soil", type: "Loam", description: "Rich in nutrients, excellent for a variety of crops.", suitableCrops: ["Wheat", "Sugarcane", "Rice"], imageUrl: null, createdAt: Date.now() },
  { id: "2", name: "Black Soil", type: "Clay", description: "High moisture retention, ideal for cotton and oilseeds.", suitableCrops: ["Cotton", "Soybean", "Sorghum"], imageUrl: null, createdAt: Date.now() },
  { id: "3", name: "Red Soil", type: "Sandy Loam", description: "Well-drained and warm, supports pulses and millets.", suitableCrops: ["Pulses", "Millets", "Groundnut"], imageUrl: null, createdAt: Date.now() },
];

function SkeletonDetail() {
  return (
    <div className="md:col-span-2">
      <div className="rounded-lg overflow-hidden border">
        <div className="w-full h-80 bg-muted animate-pulse" />
      </div>
      <div className="mt-6 space-y-3">
        <div className="h-8 w-2/5 bg-muted rounded animate-pulse" />
        <div className="h-4 w-1/3 bg-muted rounded animate-pulse" />
        <div className="h-4 w-full bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}

export default function SoilDetail() {
  const { id } = useParams();
  const [soil, setSoil] = useState<Soil | null>(null);
  const [dists, setDists] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const [soilsFromDb, distributorsFromDb] = await Promise.all([fetchSoils(), fetchDistributors()]);
        const soils = (soilsFromDb && soilsFromDb.length) ? soilsFromDb : FALLBACK_SOILS;
        const distributors = (distributorsFromDb && distributorsFromDb.length) ? distributorsFromDb : [];

        if (!mounted) return;

        const found = soils.find((s) => {
          if (!s) return false;
          if (s.id && s.id.toString() === (id ?? "")) return true;
          if (encodeURIComponent(s.name) === id) return true;
          return false;
        });

        if (found) {
          setSoil(found);
          const matchedDistributors = distributors.filter((d) =>
            found ? d.cropsAvailable.some((c) => found.suitableCrops.map(x => x.toLowerCase()).includes(c.toLowerCase())) : true,
          );
          setDists(matchedDistributors);
        } else {
          setSoil(soils[0] ?? null);
          setDists(distributors ?? []);
        }
      } catch (err: any) {
        if (!mounted) return;
        toast.error("Failed to load soil details — showing sample data.");
        setSoil(FALLBACK_SOILS[0]);
        setDists([]);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  if (loading && !soil) return <div className="container py-10">Loading...</div>;
  if (!soil) return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold">Soil not found</h1>
      <p className="text-muted-foreground">We couldn't find that soil. <Link to="/">Return home</Link></p>
    </div>
  );

  return (
    <div className="container py-10">
      <div className="grid md:grid-cols-3 gap-8">
        {loading ? <SkeletonDetail /> : (
          <div className="md:col-span-2">
            <div className="rounded-lg overflow-hidden border">
              {soil.imageUrl ? (
                <img src={soil.imageUrl} alt={soil.name} className="w-full h-80 object-cover" />
              ) : (
                <div className="w-full h-80 bg-gradient-to-tr from-emerald-50 to-amber-50 flex items-center justify-center text-8xl">🌾</div>
              )}
            </div>
            <h1 className="text-3xl font-bold mt-6">{soil.name}</h1>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-sm rounded-full bg-emerald-600/10 text-emerald-700 px-2 py-0.5 border border-emerald-600/20">{soil.type}</span>
              <span className="text-xs text-muted-foreground">{new Date(soil.createdAt ?? Date.now()).toLocaleString()}</span>
            </div>
            <p className="mt-6 text-lg">{soil.description}</p>
            <div className="mt-6">
              <h3 className="font-semibold">Suitable Crops</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {soil.suitableCrops.map((c) => (
                  <span key={c} className="text-sm bg-amber-100 text-amber-800 rounded px-3 py-1">{c}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        <aside className="border rounded-lg p-4">
          <h3 className="font-semibold">Nearby Distributors</h3>
          <p className="text-sm text-muted-foreground">Distributors that carry these seeds/crops</p>
          <div className="mt-4 space-y-3">
            {dists.length ? dists.map((d) => (
              <div key={d.id} className="border rounded p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{d.name}</div>
                    <div className="text-sm text-muted-foreground">{d.location}</div>
                    <div className="text-sm">{d.contact}</div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-sm text-muted-foreground">No distributors found for these crops.</div>
            )}
          </div>
          <div className="mt-4">
            <Button asChild>
              <a href="/admin">Manage soils & distributors</a>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
