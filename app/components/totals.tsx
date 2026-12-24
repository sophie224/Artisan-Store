import { formatPrice } from "@/lib/format";
import type { Totals as TotalsType } from "@/lib/types";

export default function Totals({ totals }: { totals: TotalsType }) {
  return (
    <dl className="space-y-2 text-ink">
      <div className="flex justify-between text-sm">
        <dt className="text-ink/70">Subtotal</dt>
        <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
      </div>
      <div className="flex justify-between text-sm">
        <dt className="text-ink/70">Shipping</dt>
        <dd className="tabular-nums">{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</dd>
      </div>
      <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-medium">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
}
