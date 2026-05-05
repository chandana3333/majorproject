export default function StatCard({ label, value, helper }) {
  return (
    <div className="glass-panel rounded-[28px] p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <h3 className="mt-3 text-3xl font-bold">{value}</h3>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </div>
  );
}
