const LOW_STOCK = 5;

export default function StockNote({ stock }: { stock: number }) {
  if (stock === 0 || stock > LOW_STOCK) return null;
  return <p className="text-sm text-accent">Only {stock} left</p>;
}
