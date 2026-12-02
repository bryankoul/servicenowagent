type Props = {
  title: string;
  value?: number;
  accent: "rose" | "slate" | "amber" | "teal";
};

export function KpiCard({ title, value, accent }: Props) {
  return (
    <article className={`kpi kpi--${accent}`}>
      <p className="kpi__title">{title}</p>
      <p className="kpi__value">{value != null ? value.toLocaleString("zh-CN") : "—"}</p>
    </article>
  );
}