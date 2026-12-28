/** Hides its content until someone asks to see it. */
export function Spoiler({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="inline-flex min-h-12 cursor-pointer list-none items-center border border-line bg-coal px-5 font-label text-lg hover:border-ember hover:text-ember [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Spoiler: show {label}</span>
        <span className="hidden group-open:inline">Hide {label}</span>
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}
