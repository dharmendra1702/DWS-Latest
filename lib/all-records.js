// Rebuild the query per request. Use actual page lengths in case the provider caps them.
export async function allRecords(query) {
  const rows = [];
  let total;
  for (;;) {
    const { data, error, count } = await query(rows.length === 0 ? { count: "exact" } : {}).order("created_at", { ascending: false })
      .order("id").range(rows.length, rows.length + 499);
    if (error) return { error };
    if (!data?.length) return { data: rows };
    if (rows.length === 0) total = count;
    rows.push(...data);
    if (total != null && rows.length >= total) return { data: rows };
  }
}
