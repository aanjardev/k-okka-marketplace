export default function Loading() {
  return (
    <main
      aria-label="Memuat halaman"
      role="status"
      className="desk motion-safe:animate-pulse"
    >
      <div className="h-12 w-2/3 rounded-xl bg-surface-mid" />
      <div className="h-64 rounded-xl bg-surface-low" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 rounded-xl bg-surface-mid" />
        ))}
      </div>
    </main>
  );
}
