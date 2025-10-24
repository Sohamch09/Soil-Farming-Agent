import { useEffect, useMemo, useState } from "react";
import type { Distributor, Soil } from "@shared/api";
import SoilCard from "@/components/Soil/SoilCard";
import DistributorCard from "@/components/Distributor/DistributorCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchDistributors, fetchSoils } from "@/services/firebase";

const fallbackSoils: Soil[] = [
  { id: "1", name: "Alluvial Soil", type: "Loam", description: "Rich in nutrients, excellent for a variety of crops.", suitableCrops: ["Wheat", "Sugarcane", "Rice"], imageUrl: null },
  { id: "2", name: "Black Soil", type: "Clay", description: "High moisture retention, ideal for cotton and oilseeds.", suitableCrops: ["Cotton", "Soybean", "Sorghum"], imageUrl: null },
  { id: "3", name: "Red Soil", type: "Sandy Loam", description: "Well-drained and warm, supports pulses and millets.", suitableCrops: ["Pulses", "Millets", "Groundnut"], imageUrl: null },
];

const fallbackDistributors: Distributor[] = [
  { id: "a", name: "GreenLeaf Agro", location: "Nashik, IN", contact: "+91 98765 43210", cropsAvailable: ["Wheat", "Rice", "Cotton"] },
  { id: "b", name: "Harvest Hub Seeds", location: "Ludhiana, IN", contact: "support@harvesthub.co", cropsAvailable: ["Soybean", "Maize", "Pulses"] },
  { id: "c", name: "SunGrow Distributors", location: "Indore, IN", contact: "+91 99887 76655", cropsAvailable: ["Sugarcane", "Groundnut", "Millets"] },
];

export default function Index() {
  const [soils, setSoils] = useState<Soil[]>(fallbackSoils);
  const [distributors, setDistributors] = useState<Distributor[]>(fallbackDistributors);
  const [soilType, setSoilType] = useState<string>("");
  const [cropQuery, setCropQuery] = useState<string>("");

  useEffect(() => {
    (async () => {
      const [s, d] = await Promise.all([fetchSoils(), fetchDistributors()]);
      if (s.length) setSoils(s);
      if (d.length) setDistributors(d);
    })();
  }, []);

  const soilTypes = useMemo(() => Array.from(new Set(soils.map((s) => s.type))).sort(), [soils]);

  const filteredSoils = useMemo(() => {
    return soils.filter((s) => {
      const typeOk = soilType ? s.type.toLowerCase() === soilType.toLowerCase() : true;
      const cropOk = cropQuery
        ? s.suitableCrops.some((c) => c.toLowerCase().includes(cropQuery.toLowerCase()))
        : true;
      return typeOk && cropOk;
    });
  }, [soils, soilType, cropQuery]);

  const filteredDists = useMemo(() => {
    return distributors.filter((d) =>
      cropQuery ? d.cropsAvailable.some((c) => c.toLowerCase().includes(cropQuery.toLowerCase())) : true,
    );
  }, [distributors, cropQuery]);

  return (
    <div className="min-h-screen">
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_10%_10%,hsl(var(--primary)/0.2),transparent),radial-gradient(50%_50%_at_90%_20%,hsl(var(--accent)/0.2),transparent)]" />
        <div className="container py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-600/10 text-emerald-700 border border-emerald-600/20 px-3 py-1 text-xs">Smart Agronomy Agent</div>
              <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Match the right crop to the right soil.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground max-w-prose">
                Explore soil characteristics, discover suitable crops, and find trusted seed and crop distributors near you. Built with Firebase auth and database.
              </p>
              <div className="mt-6 grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <Select onValueChange={(v) => setSoilType(v)} value={soilType}>
                    <SelectTrigger className="bg-background/70">
                      <SelectValue placeholder="Soil type" />
                    </SelectTrigger>
                    <SelectContent>
                      {soilTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <Input placeholder="Search by crop name (e.g. Wheat)" value={cropQuery} onChange={(e) => setCropQuery(e.target.value)} />
                  <Button onClick={() => { /* filters apply automatically */ }}>Search</Button>
                </div>
              </div>
              <div className="mt-3 text-xs text-muted-foreground">Filter soils by type or crop; distributors list filters by crop.</div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-lg border bg-gradient-to-tr from-emerald-50 to-amber-50 flex items-center justify-center text-7xl">🌿</div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <h2 className="text-2xl font-bold">Soil Details</h2>
        <p className="text-muted-foreground">Understanding soils helps you choose the best crops.</p>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSoils.map((s) => (
            <SoilCard key={s.id ?? s.name + Math.random()} soil={s} />
          ))}
        </div>
      </section>

      <section className="container py-12">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-bold">Distributors</h2>
          <a href="/admin" className="text-sm text-primary hover:underline">Admin: add new →</a>
        </div>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDists.map((d) => (
            <DistributorCard key={d.id ?? d.name + Math.random()} distributor={d} />
          ))}
        </div>
      </section>
    </div>
  );
}
