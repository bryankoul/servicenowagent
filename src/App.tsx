import { useCallback, useEffect, useState } from "react";
import type { DashboardStats } from "./types";

const dataUrl = `${import.meta.env.BASE_URL}data/stats.json`;

export function App() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${dataUrl}?t=${Date.now()}`);
      if (!res.ok) throw new Error(`无法加载数据 (${res.status})`);
      const json = (await res.json()) as DashboardStats;
      setStats(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updated = stats?.fetchedAt
    ? new Date(stats.fetchedAt).toLocaleString("zh-CN", { hour12: false })
    : "—";

  const days = stats?.windowDays ?? 7;
  const total = stats?.resolvedLast7Days;

  return (
    <div className="page page--minimal">
      {error && <div className="error">{error}</div>}

      <p className="hero-number" aria-live="polite">
        {loading && total == null ? "…" : (total ?? "—").toLocaleString("zh-CN")}
      </p>

      <p className="hero-caption">
        最近 {days} 天已解决 / 关闭的 Incident 总数
        <span className="sr-only">
          实例 {stats?.instance ?? "—"}，更新于 {updated}
        </span>
      </p>

      <button type="button" className="btn btn--ghost" onClick={() => void load()} disabled={loading}>
        {loading ? "刷新中…" : "刷新"}
      </button>
    </div>
  );
}