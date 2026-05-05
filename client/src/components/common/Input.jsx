export default function Input({ label, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <input
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-0 transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900"
        {...props}
      />
    </label>
  );
}
