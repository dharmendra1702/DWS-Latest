"use client";
import { useEffect, useState } from "react";
import { exportRows } from "@/lib/records";
import { Mail } from "lucide-react";
import { api, EmptyState, ErrorState, LoadingState } from "./ui";

export default function SubscribersTab() {
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    let current = true;
    setResult(null);
    api(`/api/admin/subscribers?page=${page}`).then((r) => {
      if (current) setResult(r);
    });
    return () => { current = false; };
  }, [page, refresh]);

  if (!result) return <LoadingState text="Loading subscribers…" />;
  if (!result.ok) return <ErrorState error={result.error} onRetry={() => setRefresh((v) => v + 1)} />;
  const { items, total, pages } = result.data;
  return (
    <section className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Newsletter subscribers ({total})</h2>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!items.length} onClick={() => exportRows("subscribers-page-" + page, items)}>Export this page</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setRefresh((v) => v + 1)}>Refresh</button>
      </div>
      {!total ? <EmptyState icon={Mail} text="No newsletter subscriptions yet." /> : (
        <>
          <ul className="my-5 divide-y divide-line">
            {items.map(({ email, created_at }) => (
              <li key={email} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="min-w-0 break-all">{email}</span>
                <time className="text-sm text-mute" dateTime={created_at}>
                  {new Date(created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </time>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-2 text-sm">
            <button className="btn btn-ghost btn-sm disabled:opacity-50" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span aria-live="polite">{page} / {pages}</span>
            <button className="btn btn-ghost btn-sm disabled:opacity-50" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </>
      )}
    </section>
  );
}
