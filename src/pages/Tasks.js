
import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Check,
  Search,
  Pencil,
  X,
  Calendar,
  AlertCircle,
  ClipboardList
} from "lucide-react";

const API = "https://santhoshsakthivel.pythonanywhere.com";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  // JWT TOKEN
  const getHeaders = () => {
    const token = localStorage.getItem("taskmate_token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };
  };

  // LOAD TASKS
  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API}/tasks`, {
        headers: getHeaders()
      });

      if (response.status === 401) {
        throw new Error("Session expired. Please login again.");
      }

      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }

      const data = await response.json();
      setTasks(data);

    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // RESET FORM
  const resetForm = () => {
    setName("");
    setPriority("Medium");
    setDueDate("");
    setEditingId(null);
  };

  // ADD OR UPDATE TASK
  const saveTask = async () => {
    if (!name.trim()) {
      alert("Please enter a task name");
      return;
    }

    setLoading(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `${API}/tasks/${editingId}` : `${API}/tasks`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            name: name.trim(),
            priority,
            due_date: dueDate
          })
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save task");
      }

      resetForm();
      await fetchTasks();

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // EDIT TASK
  const editTask = (task) => {
    setEditingId(task.id);
    setName(task.name);
    setPriority(task.priority);
    setDueDate(task.due_date || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // COMPLETE TASK
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API}/tasks/${task.id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({
          completed: !task.completed
        })
      });

      if (!response.ok) {
        throw new Error("Unable to update task");
      }

      await fetchTasks();

    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE TASK
  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      const response = await fetch(`${API}/tasks/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      if (!response.ok) {
        throw new Error("Unable to delete task");
      }

      await fetchTasks();

    } catch (error) {
      alert(error.message);
    }
  };

  // SEARCH AND FILTER
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Completed" && Boolean(task.completed)) ||
      (statusFilter === "Pending" && !task.completed);

    const matchesPriority =
      priorityFilter === "All" ||
      task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityColor = (value) => {
    if (value === "High") return "#dc2626";
    if (value === "Medium") return "#d97706";
    return "#16a34a";
  };

  const getPriorityClass = (value) => {
    if (value === "High") return "priority-badge priority-high";
    if (value === "Medium") return "priority-badge priority-medium";
    return "priority-badge priority-low";
  };

  return (
    <main className="dashboard">

      <div className="welcome">
        <h2>My Tasks</h2>
        <p>Organize your daily activities.</p>
      </div>

      <div className={`task-form-card ${editingId ? "editing" : ""}`}>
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
            placeholder="Enter your task..."
            value={name}
            onChange={e => setName(e.target.value)}
          />

          <select
            value={priority}
            onChange={e => setPriority(e.target.value)}
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />

          <button onClick={saveTask} disabled={loading}>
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
      </div>

      <div className="tasks-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          className="filter-select"
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
        >
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>
            Tasks
            <span className="count-pill">{filteredTasks.length}</span>
          </h3>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <ClipboardList size={22} />
            </div>
            <p>No matching tasks found.</p>
          </div>
        ) : (
          <div className="task-list">
            {filteredTasks.map(task => {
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
                      <span
                        className={getPriorityClass(task.priority)}
                        style={{ color: getPriorityColor(task.priority) }}
                      >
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
                      title="Edit task"
                      onClick={() => editTask(task)}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      className={`action-complete ${
                        task.completed ? "is-done" : ""
                      }`}
                      title="Complete task"
                      onClick={() => toggleTask(task)}
                    >
                      <Check size={16} />
                    </button>

                    <button
                      className="action-delete"
                      title="Delete task"
                      onClick={() => deleteTask(task.id)}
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
    </main>
  );
}

export default Tasks;
