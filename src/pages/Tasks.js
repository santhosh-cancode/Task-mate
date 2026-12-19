
import React, { useState, useEffect } from "react";
import { Plus, Trash2, Check, Search, Pencil, X } from "lucide-react";

const API = "http://127.0.0.1:5000";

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

  return (
    <main className="dashboard">

      <div className="welcome">
        <h2>My Tasks</h2>
        <p>Organize your daily activities.</p>
      </div>

      <div className="task-form">
        <input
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
          {editingId ? <Pencil size={17} /> : <Plus size={17} />}
          {loading ? "Saving..." : editingId ? "Update Task" : "Add Task"}
        </button>

        {editingId && (
          <button onClick={resetForm} type="button">
            <X size={17} /> Cancel
          </button>
        )}
      </div>

      <div style={{
        display: "flex",
        gap: 12,
        flexWrap: "wrap",
        margin: "25px 0"
      }}>
        <div className="search-box" style={{ flex: 1 }}>
          <Search size={18} />
          <input
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

        <select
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
        <h3>Tasks ({filteredTasks.length})</h3>

        {filteredTasks.length === 0 && (
          <p style={{ marginTop: 20 }}>No matching tasks found.</p>
        )}

        {filteredTasks.map(task => {
          const overdue =
            !task.completed &&
            task.due_date &&
            task.due_date < todayString;

          return (
            <div className="task-row" key={task.id}>
              <div style={{ flex: 1 }}>
                <h4 style={{
                  textDecoration: task.completed ? "line-through" : "none",
                  color: task.completed ? "#94a3b8" : "#1e293b"
                }}>
                  {task.name}
                </h4>

                <div style={{
                  display: "flex",
                  gap: 15,
                  flexWrap: "wrap",
                  marginTop: 8
                }}>
                  <span style={{ color: getPriorityColor(task.priority) }}>
                    {task.priority} Priority
                  </span>

                  <span>Due: {task.due_date || "No deadline"}</span>

                  {overdue && (
                    <span style={{ color: "#dc2626" }}>Overdue</span>
                  )}
                </div>
              </div>

              <div className="task-actions">
                <button title="Edit task" onClick={() => editTask(task)}>
                  <Pencil size={17} />
                </button>

                <button title="Complete task" onClick={() => toggleTask(task)}>
                  <Check size={18} />
                </button>

                <button title="Delete task" onClick={() => deleteTask(task.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

export default Tasks;
