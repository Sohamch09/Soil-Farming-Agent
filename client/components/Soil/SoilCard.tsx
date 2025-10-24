import type { Soil } from "@shared/api";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

export default function SoilCard({ soil }: { soil: Soil }) {
  return (
    <Link to={`/soils/${soil.id ?? encodeURIComponent(soil.name)}`} className="block">
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        {soil.imageUrl ? (
          <img src={soil.imageUrl} alt={soil.name} className="h-40 w-full object-cover" />
        ) : (
          <div className="h-40 w-full bg-gradient-to-tr from-emerald-100 to-amber-100 flex items-center justify-center text-5xl">🌾</div>
        )}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">{soil.name}</h3>
            <span className="text-xs rounded-full bg-emerald-600/10 text-emerald-700 px-2 py-0.5 border border-emerald-600/20">{soil.type}</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{soil.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {soil.suitableCrops.map((c) => (
              <span key={c} className="text-xs bg-accent text-accent-foreground/80 rounded px-2 py-0.5">{c}</span>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  );
}
