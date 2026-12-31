export default function NetworkOptions<T extends string | number | boolean>({ title, name, options, value, onChange }: {
  title: string; name: string; options: [T, string][]; value: T | null; onChange: (v: T) => void;
}) {
  return <fieldset className="min-w-0">
    <legend className="mb-2 text-sm font-bold text-slate-200">{title}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map(([key, label]) => (
        <label key={String(key)} className={'flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-primary ' +
          (value === key ? 'border-primary bg-primary/10 text-white' : 'border-border text-slate-300 hover:border-primary')}>
          <input type="radio" className="shrink-0 accent-primary" name={name} value={String(key)}
            checked={key === value} onChange={() => onChange(key)} />
          {label}
        </label>
      ))}
    </div>
  </fieldset>;
}
