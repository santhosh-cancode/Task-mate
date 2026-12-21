import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Trash2,
  Check,
  Search,
  Pencil,
  X,
  Calendar,
  AlertCircle,
  ClipboardList,
  Download,
  ArrowUpDown,
  RotateCcw
} from "lucide-react";

import { apiFetch, getLocalTodayString } from "../api";
import ConfirmModal from "../components/ConfirmModal";

const PRIORITY_RANK = { High: 1, Medium: 2, Low: 3 };

function escapeCsvCell(value) {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

function Tasks({ searchQuery = "", onSearchChange, notify, onUnauthorized }) {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [localSearch, setLocalSearch] = useState("");
  const [quickFilter, setQuickFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const search = onSearchChange ? searchQuery : localSearch;
  const setSearch = onSearchChange || setLocalSearch;

  const todayString = getLocalTodayString();

  const fetchTasks = useCallback(async () => {
    setError("");
    try {
      const data = await apiFetch("/tasks", {}, onUnauthorized);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message || "Failed to load tasks.");
      }
    } finally {
      setFetching(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const resetForm = () => {
    setName("");
    setPriority("Medium");
    setDueDate("");
    setEditingId(null);
  };

  const saveTask = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!name.trim()) {
      if (notify) notify("Please enter a task name.", "error");
      return;
    }

    setLoading(true);

    try {
      const isEditing = editingId !== null;

      await apiFetch(
        isEditing ? `/tasks/${editingId}` : "/tasks",
        {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify({
            name: name.trim(),
            priority,
            due_date: dueDate
          })
        },
        onUnauthorized
      );

      if (notify) {
        notify(isEditing ? "Task updated!" : "Task added!", "success");
      }

      resetForm();
      await fetchTasks();
    } catch (err) {
      if (err.status !== 401 && notify) {
        notify(err.message || "Unable to save task.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const editTask = (task) => {
    setEditingId(task.id);
    setName(task.name);
    setPriority(task.priority);
    setDueDate(task.due_date || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleTask = async (task) => {
    try {
      const nextCompleted = !task.completed;
      await apiFetch(
        `/tasks/${task.id}`,
        {
          method: "PUT",
          body: JSON.stringify({ completed: nextCompleted })
        },
        onUnauthorized
      );

      if (notify) {
        notify(
          nextCompleted ? "Marked as completed!" : "Moved back to pending.",
          nextCompleted ? "success" : "info"
        );
      }

      await fetchTasks();
    } catch (err) {
      if (err.status !== 401 && notify) {
        notify(err.message || "Unable to update task.", "error");
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setDeleteTarget(null);

    try {
      await apiFetch(`/tasks/${targetId}`, { method: "DELETE" }, onUnauthorized);
      if (editingId === targetId) resetForm();
      if (notify) notify("Task deleted.", "info");
      await fetchTasks();
    } catch (err) {
      if (err.status !== 401 && notify) {
        notify(err.message || "Unable to delete task.", "error");
      }
    }
  };

  const quickCounts = useMemo(() => {
    const overdue = tasks.filter(
      (t) => !t.completed && t.due_date && t.due_date < todayString
    ).length;
    const today = tasks.filter(
      (t) => !t.completed && t.due_date === todayString
    ).length;
    const upcoming = tasks.filter(
      (t) => !t.completed && t.due_date && t.due_date > todayString
    ).length;
    const completed = tasks.filter((t) => Boolean(t.completed)).length;

    return { All: tasks.length, Today: today, Upcoming: upcoming, Overdue: overdue, Completed: completed };
  }, [tasks, todayString]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = tasks.filter((task) => {
      const matchesSearch = task.name.toLowerCase().includes(query);

      const matchesQuick =
        quickFilter === "All" ||
        (quickFilter === "Today" && !task.completed && task.due_date === todayString) ||
        (quickFilter === "Upcoming" &&
          !task.completed &&
          Boolean(task.due_date) &&
          task.due_date > todayString) ||
        (quickFilter === "Overdue" &&
          !task.completed &&
          Boolean(task.due_date) &&
          task.due_date < todayString) ||
        (quickFilter === "Completed" && Boolean(task.completed));

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Completed" && Boolean(task.completed)) ||
        (statusFilter === "Pending" && !task.completed);

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesQuick && matchesStatus && matchesPriority;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "dueDate") {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      }
      if (sortBy === "priority") {
        return (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9);
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return b.id - a.id;
    });
  }, [tasks, search, quickFilter, statusFilter, priorityFilter, sortBy, todayString]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    quickFilter !== "All" ||
    statusFilter !== "All" ||
    priorityFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setQuickFilter("All");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  const exportCsv = () => {
    if (!filteredTasks.length) {
      if (notify) notify("No tasks to export.", "info");
      return;
    }

    const headers = ["Name", "Priority", "Due Date", "Status"];
    const rows = filteredTasks.map((t) => [
      escapeCsvCell(t.name),
      escapeCsvCell(t.priority),
      escapeCsvCell(t.due_date || "No deadline"),
      escapeCsvCell(t.completed ? "Completed" : "Pending")
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `taskmate-tasks-${todayString}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    if (notify) notify(`Exported ${filteredTasks.length} tasks to CSV.`, "success");
  };

  const getPriorityClass = (value) => {
    if (value === "High") return "priority-badge priority-high";
    if (value === "Medium") return "priority-badge priority-medium";
    return "priority-badge priority-low";
  };

  return (
    <main className="dashboard">
      <div className="welcome welcome-row">
        <div>
          <h2>My Tasks</h2>
          <p>Organize, prioritize, and track your daily activities.</p>
        </div>

        <button
          type="button"
          className="toolbar-export-btn"
          onClick={exportCsv}
          title="Export visible tasks to CSV"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <form
        className={`task-form-card ${editingId ? "editing" : ""}`}
        onSubmit={saveTask}
      >
        <div className="task-form-label">
          {editingId ? (
            <>
              <Pencil size={13} />
              Editing Task
            </>
          ) : (
            <>
              <Plus size={13} />
              Create New Task
            </>
          )}
        </div>

        <div className="task-form">
          <input
            type="text"
            placeholder="Enter your task and press Enter..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Task priority"
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Task due date"
          />

          <button type="submit" disabled={loading}>
            {editingId ? <Pencil size={16} /> : <Plus size={16} />}
            {loading ? "Saving..." : editingId ? "Update Task" : "Add Task"}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              type="button"
              className="btn-secondary"
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="quick-filter-chips" role="tablist" aria-label="Quick task filters">
        {["All", "Today", "Upcoming", "Overdue", "Completed"].map((chip) => (
          <button
            key={chip}
            type="button"
            className={`filter-chip ${quickFilter === chip ? "active" : ""} ${
              chip === "Overdue" && quickCounts.Overdue > 0 ? "has-alert" : ""
            }`}
            onClick={() => setQuickFilter(chip)}
          >
            <span>{chip}</span>
            <span className="filter-chip-count">{quickCounts[chip]}</span>
          </button>
        ))}
      </div>

      <div className="tasks-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear task search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          className="filter-select"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <div className="sort-select-wrap">
          <ArrowUpDown size={14} className="sort-icon" />
          <select
            className="filter-select sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tasks"
          >
            <option value="newest">Newest First</option>
            <option value="dueDate">Due Date (Soonest)</option>
            <option value="priority">Priority (High → Low)</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {fetching ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading your tasks...</p>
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
        <div className="panel">
          <div className="panel-header">
            <h3>
              Tasks
              <span className="count-pill">{filteredTasks.length}</span>
            </h3>

            {hasActiveFilters && (
              <button
                type="button"
                className="text-action-btn"
                onClick={clearFilters}
              >
                <RotateCcw size={13} /> Clear Filters
              </button>
            )}
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <ClipboardList size={22} />
              </div>
              <p>No matching tasks found.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="text-action-btn"
                  onClick={clearFilters}
                >
                  Reset all filters
                </button>
              )}
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => {
                const overdue =
                  !task.completed &&
                  task.due_date &&
                  task.due_date < todayString;

                return (
                  <div
                    className={`task-row ${task.completed ? "is-completed" : ""} ${
                      overdue ? "is-overdue" : ""
                    }`}
                    key={task.id}
                  >
                    <div className="task-row-content">
                      <h4>{task.name}</h4>

                      <div className="task-meta">
                        <span className={getPriorityClass(task.priority)}>
                          {task.priority} Priority
                        </span>

                        <span className="task-due">
                          <Calendar size={13} />
                          Due: {task.due_date || "No deadline"}
                        </span>

                        {overdue && (
                          <span className="overdue-badge">
                            <AlertCircle size={12} />
                            Overdue
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="task-actions">
                      <button
                        type="button"
                        title="Edit task"
                        onClick={() => editTask(task)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        className={`action-complete ${
                          task.completed ? "is-done" : ""
                        }`}
                        title={task.completed ? "Mark as pending" : "Complete task"}
                        onClick={() => toggleTask(task)}
                      >
                        <Check size={16} />
                      </button>

                      <button
                        type="button"
                        className="action-delete"
                        title="Delete task"
                        onClick={() => setDeleteTarget(task)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this task?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed from your list.`
            : ""
        }
        confirmLabel="Delete Task"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </main>
  );
}

export default Tasks;
