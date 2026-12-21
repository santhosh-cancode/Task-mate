import React, { useEffect, useState, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  CalendarDays,
  AlertCircle,
  RotateCcw
} from "lucide-react";

import { apiFetch, getLocalTodayString } from "../api";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

function Calendar({ notify, onUnauthorized }) {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(getLocalTodayString());
  const [quickTitle, setQuickTitle] = useState("");
  const [quickPriority, setQuickPriority] = useState("Medium");
  const [adding, setAdding] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    setError("");
    try {
      const data = await apiFetch("/tasks", {}, onUnauthorized);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message || "Unable to load calendar tasks.");
      }
    } finally {
      setFetching(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayString = getLocalTodayString();

  const formatDate = (day) =>
    [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0")
    ].join("-");

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(todayString);
  };

  const getDateTasks = (day) => {
    const date = formatDate(day);
    return tasks.filter((task) => task.due_date === date);
  };

  const selectedTasks = tasks.filter((task) => task.due_date === selectedDate);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    setAdding(true);
    try {
      await apiFetch(
        "/tasks",
        {
          method: "POST",
          body: JSON.stringify({
            name: quickTitle.trim(),
            priority: quickPriority,
            due_date: selectedDate
          })
        },
        onUnauthorized
      );

      setQuickTitle("");
      if (notify) notify(`Scheduled task for ${selectedDate}.`, "success");
      await fetchTasks();
    } catch (err) {
      if (err.status !== 401 && notify) {
        notify(err.message || "Unable to add task.", "error");
      }
    } finally {
      setAdding(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      await apiFetch(
        `/tasks/${task.id}`,
        {
          method: "PUT",
          body: JSON.stringify({ completed: !task.completed })
        },
        onUnauthorized
      );

      if (notify) {
        notify(
          !task.completed ? "Task completed!" : "Moved back to pending.",
          !task.completed ? "success" : "info"
        );
      }

      await fetchTasks();
    } catch (err) {
      if (err.status !== 401 && notify) {
        notify(err.message || "Unable to update task.", "error");
      }
    }
  };

  const getPriorityClass = (priority) => {
    if (priority === "High") return "priority-badge priority-high";
    if (priority === "Medium") return "priority-badge priority-medium";
    return "priority-badge priority-low";
  };

  return (
    <main className="dashboard">
      <div className="welcome">
        <h2>Calendar</h2>
        <p>Click any date to inspect deadlines or schedule a new task.</p>
      </div>

      {fetching ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading calendar...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <AlertCircle size={24} />
          <p>{error}</p>
          <button type="button" className="toolbar-export-btn" onClick={fetchTasks}>
            <RotateCcw size={14} /> Retry
          </button>
        </div>
      ) : (
        <>
          <section className="panel">
            <div className="calendar-header">
              <h3>
                {MONTHS[month]} {year}
              </h3>

              <div className="calendar-controls">
                <div className="calendar-legend">
                  <span className="calendar-legend-item">
                    <span className="calendar-legend-dot pending" />
                    Pending
                  </span>
                  <span className="calendar-legend-item">
                    <span className="calendar-legend-dot completed" />
                    Completed
                  </span>
                </div>

                <div className="calendar-nav-btns">
                  <button
                    type="button"
                    className="calendar-today-btn"
                    onClick={goToToday}
                  >
                    Today
                  </button>

                  <button
                    type="button"
                    onClick={previousMonth}
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={nextMonth}
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div className="calendar-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div className="calendar-day-name" key={day}>
                  {day}
                </div>
              ))}

              {Array.from({ length: firstDay }).map((_, index) => (
                <div className="calendar-empty-cell" key={`empty-${index}`} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;
                const dateStr = formatDate(day);
                const dateTasks = getDateTasks(day);

                const isToday =
                  day === today.getDate() &&
                  month === today.getMonth() &&
                  year === today.getFullYear();

                const isSelected = selectedDate === dateStr;

                return (
                  <div
                    role="button"
                    tabIndex={0}
                    className={`calendar-date ${isToday ? "today" : ""} ${
                      isSelected ? "selected" : ""
                    }`}
                    key={day}
                    onClick={() => setSelectedDate(dateStr)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedDate(dateStr);
                      }
                    }}
                  >
                    <div className="calendar-date-top">
                      <span className="calendar-date-num">{day}</span>
                      {dateTasks.length > 0 && (
                        <span className="calendar-date-count">
                          {dateTasks.length}
                        </span>
                      )}
                    </div>

                    {dateTasks.slice(0, 3).map((task) => (
                      <div
                        className={`calendar-task ${
                          task.completed ? "calendar-completed" : ""
                        }`}
                        key={task.id}
                        title={task.name}
                      >
                        {task.name}
                      </div>
                    ))}

                    {dateTasks.length > 3 && (
                      <div className="calendar-more">
                        +{dateTasks.length - 3} more
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel calendar-day-panel">
            <div className="panel-header">
              <div>
                <h3>
                  <CalendarDays size={18} />
                  Tasks for {selectedDate}
                  <span className="count-pill">{selectedTasks.length}</span>
                </h3>
                <p className="panel-subtitle">
                  {selectedDate === todayString
                    ? "Today's scheduled work"
                    : "Review or schedule tasks for this date"}
                </p>
              </div>
            </div>

            <form className="calendar-quick-form" onSubmit={handleQuickAdd}>
              <input
                type="text"
                placeholder={`Quick add task for ${selectedDate}...`}
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
              />
              <select
                value={quickPriority}
                onChange={(e) => setQuickPriority(e.target.value)}
                aria-label="Priority"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
              <button type="submit" disabled={adding}>
                <Plus size={16} />
                {adding ? "Adding..." : "Schedule"}
              </button>
            </form>

            {selectedTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <CalendarDays size={22} />
                </div>
                <p>No tasks scheduled for {selectedDate}.</p>
              </div>
            ) : (
              <div className="task-list">
                {selectedTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`task-row ${task.completed ? "is-completed" : ""}`}
                  >
                    <div className="task-row-content">
                      <h4>{task.name}</h4>
                      <div className="task-meta">
                        <span className={getPriorityClass(task.priority)}>
                          {task.priority} Priority
                        </span>
                      </div>
                    </div>

                    <div className="task-actions">
                      <button
                        type="button"
                        className={`action-complete ${
                          task.completed ? "is-done" : ""
                        }`}
                        title={task.completed ? "Mark pending" : "Complete task"}
                        onClick={() => toggleTask(task)}
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default Calendar;
