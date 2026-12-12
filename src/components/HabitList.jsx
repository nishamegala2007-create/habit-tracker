import { useState } from "react";
import HabitForm from "./HabitForm.jsx";

export default function HabitList({ habits, doneToday, streaks, onToggle, onEdit, onDelete }) {
  const [editingId, setEditingId] = useState(null);

  if (habits.length === 0) {
    return (
      <p className="empty-habits">
        <span className="empty-habits-icon" aria-hidden="true">🌱</span>
        <span>Your garden is waiting</span>
        <small>Add a habit above and watch your progress grow.</small>
      </p>
    );
  }

  return (
    <ul className="habit-list">
      {habits.map((habit, index) => {
        const done = doneToday.includes(habit.id);

        if (editingId === habit.id) {
          return (
            <li key={habit.id} className="habit-edit-card">
              <HabitForm
                initial={habit}
                submitLabel="Save"
                onSubmit={(changes) => {
                  onEdit(habit.id, changes);
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            </li>
          );
        }

        return (
          <li
            key={habit.id}
            className={`habit-row ${done ? "is-done" : ""}`}
            style={{ "--row-index": index }}
          >
            <button
              onClick={() => onToggle(habit.id)}
              role="switch"
              aria-checked={done}
              aria-label={`Mark ${habit.name} as ${done ? "not done" : "done"} today`}
              className={`habit-toggle ${done ? "active" : ""}`}
            >
              <span />
            </button>

            <span className="habit-icon">{habit.icon}</span>
            <span className="habit-name">
              {habit.name}
            </span>
            <span className="streak-pill">
              <span aria-hidden="true">🔥</span> {streaks[habit.id] ?? 0}d
            </span>

            <button
              onClick={() => setEditingId(habit.id)}
              className="row-action"
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Delete "${habit.name}"?`)) onDelete(habit.id);
              }}
              className="row-action delete-action"
            >
              Delete
            </button>
          </li>
        );
      })}
    </ul>
  );
}
