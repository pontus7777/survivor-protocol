export function PageTitle({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 max-w-2xl pt-10">
      <h1 className="text-5xl sm:text-6xl">{title}</h1>
      <p className="mt-3 text-lg text-mute">{children}</p>
    </div>
  );
}
