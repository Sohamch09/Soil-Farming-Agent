import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SoilCard from "@/components/Soil/SoilCard";
import DistributorCard from "@/components/Distributor/DistributorCard";
import type { Soil, Distributor } from "@shared/api";
import { createDistributor, createSoil, fetchDistributors, fetchSoils } from "@/services/firebase";
import { useAuth } from "@/hooks/useAuth";

export default function Admin() {
  const { user, firebaseIsConfigured } = useAuth();
  const [soils, setSoils] = useState<Soil[]>([]);
  const [distributors, setDistributors] = useState<Distributor[]>([]);

  const [soilForm, setSoilForm] = useState({ name: "", type: "", description: "", crops: "" });
  const [soilImage, setSoilImage] = useState<File | undefined>(undefined);

  const [distForm, setDistForm] = useState({ name: "", location: "", contact: "", crops: "" });

  useEffect(() => {
    (async () => {
      const [s, d] = await Promise.all([fetchSoils(), fetchDistributors()]);
      setSoils(s);
      setDistributors(d);
    })();
  }, []);

  const canUseForms = firebaseIsConfigured && !!user;

  async function submitSoil() {
    const payload: Omit<Soil, "id"> = {
      name: soilForm.name.trim(),
      type: soilForm.type.trim(),
      description: soilForm.description.trim(),
      suitableCrops: soilForm.crops.split(",").map((s) => s.trim()).filter(Boolean),
      imageUrl: null,
    };
    const id = await createSoil(payload, soilImage, user?.uid);
    setSoils([{ ...payload, id: id!, imageUrl: payload.imageUrl ?? null }, ...soils]);
    setSoilForm({ name: "", type: "", description: "", crops: "" });
    setSoilImage(undefined);
  }

  async function submitDistributor() {
    const payload: Omit<Distributor, "id"> = {
      name: distForm.name.trim(),
      location: distForm.location.trim(),
      contact: distForm.contact.trim(),
      cropsAvailable: distForm.crops.split(",").map((s) => s.trim()).filter(Boolean),
    } as any;
    const id = await createDistributor(payload, user?.uid);
    setDistributors([{ ...payload, id: id! }, ...distributors]);
    setDistForm({ name: "", location: "", contact: "", crops: "" });
  }

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Post and manage soils and distributors.</p>
        {!firebaseIsConfigured && (
          <div className="mt-2 text-sm text-amber-700 bg-amber-100 border border-amber-200 rounded p-3">Connect Firebase to persist data.</div>
        )}
        {firebaseIsConfigured && !user && (
          <div className="mt-2 text-sm text-amber-700 bg-amber-100 border border-amber-200 rounded p-3">Sign in to add and edit data.</div>
        )}
      </div>

      <Tabs defaultValue="soils">
        <TabsList>
          <TabsTrigger value="soils">Soils</TabsTrigger>
          <TabsTrigger value="distributors">Distributors</TabsTrigger>
        </TabsList>
        <TabsContent value="soils" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-3">Post Soil Details</h2>
              <div className="grid gap-3">
                <div className="grid gap-1">
                  <Label>Soil Name</Label>
                  <Input value={soilForm.name} onChange={(e) => setSoilForm({ ...soilForm, name: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>Soil Type/Category</Label>
                  <Input value={soilForm.type} onChange={(e) => setSoilForm({ ...soilForm, type: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>Description</Label>
                  <Textarea value={soilForm.description} onChange={(e) => setSoilForm({ ...soilForm, description: e.target.value })} rows={5} />
                </div>
                <div className="grid gap-1">
                  <Label>Suitable Crops (comma separated)</Label>
                  <Input value={soilForm.crops} onChange={(e) => setSoilForm({ ...soilForm, crops: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>Image Upload (optional)</Label>
                  <Input type="file" accept="image/*" onChange={(e) => setSoilImage(e.target.files?.[0])} />
                </div>
                <div>
                  <Button onClick={submitSoil} disabled={!canUseForms}>Add Soil</Button>
                </div>
              </div>
            </div>
            <div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {soils.map((s) => (
                  <SoilCard key={s.id ?? s.name + Math.random()} soil={s} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="distributors" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-3">Post Distributor Details</h2>
              <div className="grid gap-3">
                <div className="grid gap-1">
                  <Label>Distributor Name</Label>
                  <Input value={distForm.name} onChange={(e) => setDistForm({ ...distForm, name: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>Location</Label>
                  <Input value={distForm.location} onChange={(e) => setDistForm({ ...distForm, location: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>Contact Details</Label>
                  <Input value={distForm.contact} onChange={(e) => setDistForm({ ...distForm, contact: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>Seeds/Crops Available (comma separated)</Label>
                  <Input value={distForm.crops} onChange={(e) => setDistForm({ ...distForm, crops: e.target.value })} />
                </div>
                <div>
                  <Button onClick={submitDistributor} disabled={!canUseForms}>Add Distributor</Button>
                </div>
              </div>
            </div>
            <div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {distributors.map((d) => (
                  <DistributorCard key={d.id ?? d.name + Math.random()} distributor={d} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
