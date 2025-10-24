import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createSoil, firebaseIsConfigured } from "@/services/firebase";
import { useAuth } from "@/hooks/useAuth";

export default function AddSoilModal() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", type: "", description: "", crops: "" });
  const [file, setFile] = useState<File | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const canUse = firebaseIsConfigured && !!user;

  async function submit() {
    try {
      setLoading(true);
      const payload = {
        name: form.name.trim(),
        type: form.type.trim(),
        description: form.description.trim(),
        suitableCrops: form.crops.split(",").map((s) => s.trim()).filter(Boolean),
      } as any;
      const id = await createSoil(payload, file, user?.uid);
      alert("Soil added successfully");
      setForm({ name: "", type: "", description: "", crops: "" });
      setFile(undefined);
      setOpen(false);
      // navigate to soil page if id
      if (id) {
        window.location.href = `/soils/${id}`;
      }
    } catch (e: any) {
      alert("Error adding soil: " + (e?.message ?? e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Add Soil</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Soil Details</DialogTitle>
        </DialogHeader>
        {!canUse && (
          <p className="text-sm text-amber-700 bg-amber-100 p-2 rounded">Sign in and configure Firebase to persist soils.</p>
        )}
        <div className="grid gap-3 py-3">
          <div className="grid gap-1">
            <Label>Soil Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <Label>Soil Type/Category</Label>
            <Input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
          </div>
          <div className="grid gap-1">
            <Label>Suitable Crops (comma separated)</Label>
            <Input value={form.crops} onChange={(e) => setForm({ ...form, crops: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <Label>Image Upload (optional)</Label>
            <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0])} />
          </div>
          <div className="flex justify-end">
            <Button onClick={submit} disabled={!canUse || loading}>
              {loading ? "Adding..." : "Add Soil"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
