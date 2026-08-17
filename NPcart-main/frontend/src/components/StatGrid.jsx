export default function StatGrid({ stats }) {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <div className="panel p-4" key={stat.label}>
          <p className="text-sm text-slate-500">{stat.label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-950">{stat.value}</p>
        </div>
      ))}
    </div>
  );
}
