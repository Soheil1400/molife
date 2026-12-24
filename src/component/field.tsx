export function Field({
  label,
  value,
  onChange,
  placeholder,
  inputMode,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  inputMode?: "numeric" | "decimal" | "text";
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm muted">{label}</span>
      <input
        className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none"
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
