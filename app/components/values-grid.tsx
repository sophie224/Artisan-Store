import { Hand, Heart, Leaf, Package } from "lucide-react";
import { values } from "@/lib/site";

const icons = {
  hand: Hand,
  leaf: Leaf,
  package: Package,
  heart: Heart,
};

export default function ValuesGrid() {
  return (
    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
      {values.map((value) => {
        const Icon = icons[value.icon];
        return (
          <div key={value.title}>
            <div className="flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
              <Icon aria-hidden="true" className="size-6" />
            </div>
            <h3 className="mt-5 font-serif text-xl text-ink">{value.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{value.description}</p>
          </div>
        );
      })}
    </div>
  );
}
