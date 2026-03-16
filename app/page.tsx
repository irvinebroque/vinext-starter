import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

type TableRow = {
  name: string;
};

async function getDatabaseSnapshot() {
  try {
    const result = await env.MY_D1_DB.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
    ).all<TableRow>();

    return {
      ok: true,
      tables: result.results,
      queriedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      ok: false,
      tables: [] as TableRow[],
      queriedAt: new Date().toISOString(),
      message: error instanceof Error ? error.message : "Unknown D1 error",
    };
  }
}

export default async function Home() {
  const database = await getDatabaseSnapshot();

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-20 text-slate-50">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-300">
            SSR + D1 binding
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            The homepage now runs a D1 query during server render.
          </h1>
          <p className="max-w-2xl text-lg text-slate-300">
            This page imports `env` from `cloudflare:workers`, uses the `MY_D1_DB`
            binding, and queries SQLite metadata before the HTML is returned.
          </p>
        </div>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-950/30 backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Query result</h2>
              <p className="text-sm text-slate-400">
                Rendered on the server at {database.queriedAt}
              </p>
            </div>
            <span
              className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-medium ${database.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}
            >
              {database.ok ? "D1 query succeeded" : "D1 query failed"}
            </span>
          </div>

          {database.ok ? (
            <div className="mt-6 space-y-3">
              <p className="text-sm text-slate-300">
                Tables discovered in `MY_D1_DB`: {database.tables.length}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {database.tables.length > 0 ? (
                  database.tables.map((table) => (
                    <div
                      key={table.name}
                      className="rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 font-mono text-sm text-cyan-200"
                    >
                      {table.name}
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-slate-400">
                    No tables found yet. The SSR query still reached D1 successfully.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
              {database.message}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
