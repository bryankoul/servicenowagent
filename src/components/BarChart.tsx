import type { Bucket } from "../types";

type Props = {
  title: string;
  items: Bucket[];
};

export function BarChart({ title, items }: Props) {
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <article className="panel">
      <h2 className="panel__title">{title}</h2>
      {items.length === 0 ? (
        <p className="empty">暂无数据</p>
      ) : (
        <ul className="bars">
          {items.map((item) => (
            <li key={item.label} className="bars__row">
              <span className="bars__label" title={item.label}>
                {item.label}
              </span>
              <span className="bars__track">
                <span
                  className="bars__fill"
                  style={{ width: `${(item.count / max) * 100}%` }}
                />
              </span>
              <span className="bars__count">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}