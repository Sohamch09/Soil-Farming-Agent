import type { Distributor } from "@shared/api";
import { Card } from "@/components/ui/card";

export default function DistributorCard({ distributor }: { distributor: Distributor }) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-lg">{distributor.name}</h3>
          <p className="text-sm text-muted-foreground">{distributor.location}</p>
          <p className="text-sm mt-1">{distributor.contact}</p>
        </div>
        <div className="text-3xl">🏪</div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {distributor.cropsAvailable.map((c) => (
          <span key={c} className="text-xs bg-amber-100 text-amber-800 rounded px-2 py-0.5 border border-amber-200">{c}</span>
        ))}
      </div>
    </Card>
  );
}
