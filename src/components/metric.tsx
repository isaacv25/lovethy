export function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="font-mono text-2xl font-black text-navy">{value}</div>
      <div className="text-xs font-semibold uppercase tracking-normal text-muted">{label}</div>
    </div>
  );
}
