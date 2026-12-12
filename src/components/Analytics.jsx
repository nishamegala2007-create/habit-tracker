import { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { lastNDays, toKey } from "../utils/dates.js";

// Chart.js only includes what you register, which keeps the bundle small
ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Filler);

export default function Analytics({ habits, logs, dark }) {
  const [range, setRange] = useState("week"); // "week" | "month"
  const n = range === "week" ? 7 : 30;

  // For each day: how many of the current habits were completed
  const days = useMemo(() => {
    return lastNDays(n).map((date) => {
      const key = toKey(date);
      const doneIds = logs[key] ?? [];
      const activeHabits = habits.filter((h) => (h.createdAt ?? key) <= key);
      const done = activeHabits.filter((h) => doneIds.includes(h.id)).length;
      const pct = activeHabits.length ? Math.round((done / activeHabits.length) * 100) : null;
      return { date, key, done, pct, activeCount: activeHabits.length };
    });
  }, [habits, logs, n]);

  const labels = days.map((d) =>
    range === "week"
      ? d.date.toLocaleDateString(undefined, { weekday: "short" })
      : d.date.getDate().toString()
  );
  const eligibleDays = days.filter((d) => d.activeCount > 0);
  const avg = eligibleDays.length
    ? Math.round(eligibleDays.reduce((s, d) => s + d.pct, 0) / eligibleDays.length)
    : 0;
  const perfectDays = eligibleDays.filter((d) => d.pct === 100).length;

  // Completion rate for each habit over the chosen range
  const perHabit = habits.map((h) => {
    const activeDays = days.filter((d) => (h.createdAt ?? d.key) <= d.key);
    const count = activeDays.filter((d) => (logs[d.key] ?? []).includes(h.id)).length;
    return {
      ...h,
      count,
      activeDays: activeDays.length,
      pct: activeDays.length ? Math.round((count / activeDays.length) * 100) : 0,
    };
  });

  const text = dark ? "#d7bec7" : "#856a74";
  const grid = dark ? "rgba(238,170,192,0.15)" : "rgba(193,92,123,0.14)";
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.y}% completed` } },
    },
    scales: {
      y: { min: 0, max: 100, ticks: { color: text, callback: (v) => v + "%" }, grid: { color: grid } },
      x: { ticks: { color: text }, grid: { display: false } },
    },
  };

  const data = {
    labels,
    datasets: [
      {
        data: days.map((d) => d.pct),
        backgroundColor: "rgba(193,92,123,0.76)",
        borderColor: "#b45170",
        borderRadius: 6,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  return (
    <section className="analytics-content">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR MOMENTUM</p>
          <h2>Progress</h2>
        </div>
        <div className="range-switcher">
          {[
            ["week", "Week"],
            ["month", "Month"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setRange(value)}
              className={`range-button ${range === value ? "selected" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <Stat label={`Average, last ${n} days`} value={`${avg}%`} />
        <Stat label="Days with every habit done" value={perfectDays} />
      </div>

      <div className="chart-card">
        {range === "week" ? <Bar data={data} options={options} /> : <Line data={data} options={options} />}
      </div>

      {perHabit.length > 0 && (
        <ul className="habit-stats-list">
          {perHabit.map((h) => (
            <li key={h.id}>
              <div className="habit-stat-heading">
                <span className="habit-stat-name">
                  {h.icon} {h.name}
                </span>
                <span className="habit-stat-count">
                  {h.count}/{h.activeDays} days
                </span>
              </div>
              <div className="stat-track">
                <div className="stat-fill" style={{ width: `${h.pct}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
