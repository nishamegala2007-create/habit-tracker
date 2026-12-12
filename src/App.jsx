import { useEffect, useMemo, useRef, useState } from "react";
import useLocalStorage from "./hooks/useLocalStorage.js";
import { habitStreak, isDateKey, todayKey } from "./utils/dates.js";
import HabitForm from "./components/HabitForm.jsx";
import HabitList from "./components/HabitList.jsx";
import Analytics from "./components/Analytics.jsx";

export default function App() {
  // habits: [{ id, name, icon, createdAt }]
  const [habits, setHabits] = useLocalStorage("ht-habits", []);
  // logs: { "2026-12-12": [habitId, habitId] }  (which habits were done on each day)
  const [logs, setLogs] = useLocalStorage("ht-logs", {});
  // journal: { "2026-12-12": "Today's note" }
  const [journal, setJournal] = useLocalStorage("ht-journal", {});
  const [dark, setDark] = useLocalStorage(
    "ht-dark",
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
  );
  const [backupMessage, setBackupMessage] = useState("");
  const [journalMessage, setJournalMessage] = useState("");
  const [journalOpen, setJournalOpen] = useState(false);
  const [journalDate, setJournalDate] = useState(todayKey());
  const importInput = useRef(null);

  // Dark mode = a "dark" class on <html>, which Tailwind's dark: variants react to
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const today = todayKey();
  const doneToday = logs[today] ?? [];
  const doneCount = habits.filter((habit) => doneToday.includes(habit.id)).length;
  const habitsWithDates = useMemo(
    () =>
      habits.map((habit) => {
        if (habit.createdAt) return habit;
        const loggedDays = Object.entries(logs)
          .filter(([, ids]) => ids.includes(habit.id))
          .map(([day]) => day)
          .sort();
        return { ...habit, createdAt: loggedDays[0] ?? today };
      }),
    [habits, logs, today]
  );

  useEffect(() => {
    if (habits.some((habit) => !habit.createdAt)) {
      setHabits((previous) =>
        previous.map((habit) =>
          habit.createdAt
            ? habit
            : habitsWithDates.find((datedHabit) => datedHabit.id === habit.id) ?? habit
        )
      );
    }
  }, [habits, habitsWithDates, setHabits]);

  const addHabit = ({ name, icon }) =>
    setHabits((prev) => [...prev, { id: crypto.randomUUID(), name, icon, createdAt: today }]);

  const editHabit = (id, changes) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...changes } : h)));

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setLogs((prev) => {
      const next = {};
      for (const [day, ids] of Object.entries(prev)) next[day] = ids.filter((x) => x !== id);
      return next;
    });
  };

  const toggleHabit = (id) =>
    setLogs((prev) => {
      const ids = prev[today] ?? [];
      const updated = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      return { ...prev, [today]: updated };
    });

  const updateJournal = (date, value) => {
    setJournal((prev) => ({ ...prev, [date]: value }));
    setJournalMessage(value.trim() ? "Saved for today" : "Today's note cleared");
  };

  const dailyQuotes = [
    "A small step today can become a beautiful path tomorrow.",
    "Give yourself the grace to grow at your own pace.",
    "Notice the little things. They are quietly becoming the big things.",
    "You do not need to be perfect to make progress.",
    "Today is a gentle place to begin again.",
    "Let your quiet efforts become your loudest success.",
    "Breathe, begin, and trust the next small step.",
  ];
  const quoteForDate = (day) => {
    const quoteIndex = Math.floor(new Date(`${day}T00:00:00`).getTime() / 86400000);
    return dailyQuotes[((quoteIndex % dailyQuotes.length) + dailyQuotes.length) % dailyQuotes.length];
  };
  const dailyQuote = quoteForDate(today);

  const savedJournalDays = useMemo(
    () =>
      Object.entries(journal)
        .filter(([, note]) => typeof note === "string" && note.trim())
        .sort(([dayA], [dayB]) => dayB.localeCompare(dayA)),
    [journal]
  );

  const formatJournalDate = (day) =>
    new Date(`${day}T00:00:00`).toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const openJournalDate = (day) => {
    setJournalDate(day);
    setJournalMessage("");
  };

  const exportData = () => {
    const backup = JSON.stringify({ habits: habitsWithDates, logs, journal }, null, 2);
    const url = URL.createObjectURL(new Blob([backup], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `habit-tracker-backup-${today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    setBackupMessage("Backup downloaded.");
  };

  const importData = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const imported = JSON.parse(await file.text());
      if (
        !imported ||
        typeof imported !== "object" ||
        !Array.isArray(imported.habits) ||
        !imported.logs ||
        typeof imported.logs !== "object" ||
        Array.isArray(imported.logs)
      ) {
        throw new Error("The file must contain habits and logs.");
      }

      const ids = new Set();
      const importedHabits = imported.habits.map((habit) => {
        if (
          !habit ||
          typeof habit.id !== "string" ||
          !habit.id ||
          ids.has(habit.id) ||
          typeof habit.name !== "string" ||
          !habit.name.trim() ||
          typeof habit.icon !== "string"
        ) {
          throw new Error("The backup contains an invalid or duplicate habit.");
        }
        ids.add(habit.id);
        return { id: habit.id, name: habit.name, icon: habit.icon, createdAt: habit.createdAt };
      });

      const importedLogs = {};
      for (const [day, loggedIds] of Object.entries(imported.logs)) {
        if (!isDateKey(day) || !Array.isArray(loggedIds)) {
          throw new Error("The backup contains an invalid log entry.");
        }
        if (loggedIds.some((id) => typeof id !== "string" || !ids.has(id))) {
          throw new Error("A log entry refers to a habit that is not in the backup.");
        }
        importedLogs[day] = [...new Set(loggedIds)];
      }

      const importedJournal = {};
      if (imported.journal !== undefined) {
        if (!imported.journal || typeof imported.journal !== "object" || Array.isArray(imported.journal)) {
          throw new Error("The backup contains invalid journal entries.");
        }
        for (const [day, note] of Object.entries(imported.journal)) {
          if (!isDateKey(day) || typeof note !== "string") {
            throw new Error("The backup contains an invalid journal entry.");
          }
          importedJournal[day] = note;
        }
      }

      const normalizedHabits = importedHabits.map((habit) => {
        if (habit.createdAt && !isDateKey(habit.createdAt)) {
          throw new Error("The backup contains an invalid habit creation date.");
        }
        const firstLog = Object.entries(importedLogs)
          .filter(([, loggedIds]) => loggedIds.includes(habit.id))
          .map(([day]) => day)
          .sort()[0];
        return { ...habit, createdAt: habit.createdAt ?? firstLog ?? today };
      });

      setHabits(normalizedHabits);
      setLogs(importedLogs);
      setJournal(importedJournal);
      setBackupMessage("Backup imported successfully.");
    } catch (error) {
      setBackupMessage(`Import failed: ${error.message}`);
    } finally {
      event.target.value = "";
    }
  };

  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">✳</div>
          <div>
            <p className="eyebrow">A LITTLE BETTER, EVERY DAY</p>
            <h1>Habit garden</h1>
            <p className="header-date">{dateLabel}</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            onClick={exportData}
            className="quiet-button"
          >
            <span aria-hidden="true">↥</span> Export
          </button>
          <button
            onClick={() => importInput.current?.click()}
            className="quiet-button"
          >
            <span aria-hidden="true">↧</span> Import
          </button>
          <input
            ref={importInput}
            type="file"
            accept="application/json,.json"
            onChange={importData}
            className="hidden"
            aria-label="Import habit tracker backup"
          />
          <button
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="theme-button"
          >
            {dark ? "☀️" : "☾"}
          </button>
        </div>
      </header>

      <main className="tracker-main">
        {backupMessage && (
          <p role="status" className="backup-message">
            {backupMessage}
          </p>
        )}
        {journalOpen ? (
          <section className="journal-page">
            <button className="journal-back" type="button" onClick={() => setJournalOpen(false)}>
              <span aria-hidden="true">←</span> Back to garden
            </button>

            <div className="panel journal-editor">
              <div className="journal-editor-heading">
                <div>
                  <p className="eyebrow">DAILY JOURNAL</p>
                  <h2>{journalDate === today ? "Today" : formatJournalDate(journalDate)}</h2>
                </div>
                <input
                  className="journal-date"
                  type="date"
                  value={journalDate}
                  max={today}
                  onChange={(event) => openJournalDate(event.target.value)}
                  aria-label="Choose journal date"
                />
              </div>
              <p className="daily-quote">“{quoteForDate(journalDate)}”</p>
              <textarea
                className="journal-textarea"
                value={journal[journalDate] ?? ""}
                onChange={(event) => updateJournal(journalDate, event.target.value)}
                placeholder="Write about your day, your feelings, or one thing you are grateful for..."
                aria-label={`${formatJournalDate(journalDate)} journal note`}
                rows={10}
              />
              {journalMessage && (
                <p className="journal-status journal-status-editor" role="status">{journalMessage}</p>
              )}
            </div>

            <div className="panel journal-history">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR NOTES</p>
                  <h2>Past entries</h2>
                </div>
                <span className="habit-count">{savedJournalDays.length} {savedJournalDays.length === 1 ? "entry" : "entries"}</span>
              </div>
              {savedJournalDays.length > 0 ? (
                <div className="journal-entry-list">
                  {savedJournalDays.map(([day, note]) => (
                    <button
                      type="button"
                      className={`journal-entry ${day === journalDate ? "selected" : ""}`}
                      key={day}
                      onClick={() => openJournalDate(day)}
                    >
                      <span className="journal-entry-date">{formatJournalDate(day)}</span>
                      <span className="journal-entry-preview">{note}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="empty-journal">No saved entries yet. Your first note starts here.</p>
              )}
            </div>
          </section>
        ) : (
          <>
        <section className="daily-card">
          <div className="daily-card-top">
            <div>
              <p className="eyebrow">YOUR DAILY CHECK-IN</p>
              <h2>Make today count<span className="title-period">.</span></h2>
              <p className="daily-subtitle">Small steps grow into something wonderful.</p>
            </div>
            <div className="progress-ring" aria-hidden="true">
              <span>{habits.length ? Math.round((doneCount / habits.length) * 100) : 0}%</span>
            </div>
          </div>
          <div className="daily-progress-copy">
            <span>{habits.length > 0 ? `${doneCount} of ${habits.length} done` : "Ready when you are"}</span>
            {habits.length > 0 && doneCount === habits.length && <span className="complete-message">Lovely work ✨</span>}
          </div>
          {habits.length > 0 && (
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${(doneCount / habits.length) * 100}%` }}
                role="progressbar"
                aria-label="Today's habit completion"
                aria-valuemin={0}
                aria-valuemax={habits.length}
                aria-valuenow={doneCount}
              />
            </div>
          )}
        </section>

        <button
          type="button"
          className="panel journal-panel journal-card"
          onClick={() => {
            setJournalDate(today);
            setJournalMessage("");
            setJournalOpen(true);
          }}
          aria-label="Open daily journal"
        >
          <div className="journal-heading">
            <div>
              <p className="eyebrow">DAILY JOURNAL</p>
              <h2>A moment for yourself</h2>
            </div>
            <span className="journal-open-arrow" aria-hidden="true">→</span>
          </div>
          <p className="journal-card-quote">“{dailyQuote}”</p>
          {journal[today]?.trim() && (
            <p className="journal-card-preview">{journal[today]}</p>
          )}
        </button>

        <div className="tracker-columns">
          <section className="panel habits-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">BUILD YOUR ROUTINE</p>
                <h2>Today</h2>
              </div>
              <span className="habit-count">{habits.length} {habits.length === 1 ? "habit" : "habits"}</span>
            </div>
            <HabitForm submitLabel="Add habit" onSubmit={addHabit} />
            <HabitList
              habits={habitsWithDates}
              doneToday={doneToday}
              streaks={Object.fromEntries(
                habitsWithDates.map((habit) => [habit.id, habitStreak(habit, logs, today)])
              )}
              onToggle={toggleHabit}
              onEdit={editHabit}
              onDelete={deleteHabit}
            />
          </section>
          <div className="panel analytics-panel">
            <Analytics habits={habitsWithDates} logs={logs} dark={dark} />
          </div>
        </div>
          </>
        )}
      </main>
    </div>
  );
}
