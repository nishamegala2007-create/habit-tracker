import { useState } from "react";

export const ICONS = ["💧", "📚", "🏃", "🧘", "💪", "🥗", "😴", "✍️", "🎸", "🧹", "💊", "🌱"];

// Used for both adding a new habit and editing an existing one
export default function HabitForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? ICONS[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit({ name: trimmed, icon });
    if (!initial) setName(""); // clear the box after adding
  };

  return (
    <form onSubmit={handleSubmit} className="habit-form">
      <div className="habit-form-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name a habit, e.g. Drink water"
          maxLength={40}
          className="habit-name-input"
        />
        <button
          type="submit"
          className="add-habit-button"
        >
          <span aria-hidden="true">＋</span> {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="quiet-button"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="emoji-picker" role="radiogroup" aria-label="Choose an icon">
        {ICONS.map((ic) => (
          <button
            key={ic}
            type="button"
            role="radio"
            aria-checked={icon === ic}
            onClick={() => setIcon(ic)}
            className={`emoji-option ${
              icon === ic
                ? "selected"
                : ""
            }`}
          >
            {ic}
          </button>
        ))}
      </div>
      <label className="custom-emoji-label">
        Custom emoji
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          aria-label="Custom emoji"
          maxLength={8}
          className="custom-emoji-input"
        />
      </label>
    </form>
  );
}
