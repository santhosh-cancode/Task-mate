import React, { useEffect, useState, useCallback } from "react";
import {
  CheckCircle,
  Clock,
  ListTodo,
  AlertCircle,
  Target,
  ClipboardList,
  ArrowRight,
  RotateCcw
} from "lucide-react";

import {
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import StatCard from "../components/StatCard";
import { apiFetch, getLocalTodayString } from "../api";

const BAR_COLORS = ["#059669", "#d97706", "#be123c"];

function Dashboard({ user, onNavigate, onUnauthorized }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const displayName = user?.name?.trim();

  const fetchTasks = useCallback(async () => {
    setError("");
    try {
      const data = await apiFetch("/tasks", {}, onUnauthorized);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message || "Unable to fetch tasks.");
      }
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const today = getLocalTodayString();

  // Statistics
  const total = tasks.length;
  const completed = tasks.filter((task) => Boolean(task.completed)).length;
  const pending = total - completed;
  const overdue = tasks.filter(
    (task) => !task.completed && task.due_date && task.due_date < today
  ).length;
  const onTrack = Math.max(0, pending - overdue);
  const dueToday = tasks.filter(
    (task) => !task.completed && task.due_date === today
  ).length;

  const completionRate = total
    ? Math.round((completed / total) * 100)
    : 0;

  // Non-overlapping breakdown so chart bars sum accurately to total
  const chartData = [
    { name: "Completed", tasks: completed },
    { name: "On Track", tasks: onTrack },
    { name: "Overdue", tasks: overdue }
  ];

  const recentTasks = tasks.slice(0, 5);

  const getPriorityClass = (priority) => {
    if (priority === "High") return "priority-badge priority-high";
    if (priority === "Medium") return "priority-badge priority-medium";
    return "priority-badge priority-low";
  };

  return (
    <main className="dashboard">
      <div className="welcome">
        <h2>
          {displayName ? `Welcome back, ${displayName}! 👋` : "Welcome back! 👋"}
        </h2>
        <p>Here is your productivity overview.</p>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading dashboard...</p>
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
          <div className="stats-grid">
            <StatCard
              title="Total Tasks"
              value={total}
              icon={<ListTodo size={20} color="#1e40af" />}
              color="#eff6ff"
              description="All your tasks"
            />

            <StatCard
              title="Completed"
              value={completed}
              icon={<CheckCircle size={20} color="#059669" />}
              color="#ecfdf5"
              description="Tasks finished"
            />

            <StatCard
              title="Pending"
              value={pending}
              icon={<Clock size={20} color="#d97706" />}
              color="#fffbeb"
              description="Tasks remaining"
            />

            <StatCard
              title="Overdue"
              value={overdue}
              icon={<AlertCircle size={20} color="#be123c" />}
              color="#fff1f2"
              description="Need attention"
            />
          </div>

          <section className="panel progress-panel">
            <div className="progress-header">
              <h3>
                <span className="progress-title-icon">
                  <Target size={17} />
                </span>
                Overall Progress
              </h3>

              <strong className="progress-badge">{completionRate}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${completionRate}%` }}
              />
            </div>

            <div className="progress-meta">
              <span>{completed} out of {total} tasks completed</span>
              <span>
                {dueToday > 0 ? `${dueToday} due today · ` : ""}
                {pending} remaining
              </span>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="panel chart-panel">
              <h3>Task Overview</h3>
              <p className="panel-subtitle">
                Completed, on-track, and overdue task breakdown
              </p>

              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="#e5e9f2"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f1f5f9", radius: 8 }}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e9f2",
                        borderRadius: "12px",
                        boxShadow: "0 10px 24px -4px rgba(15, 23, 42, 0.1)",
                        fontSize: "13px",
                        color: "#0f172a"
                      }}
                    />

                    <Bar
                      dataKey="tasks"
                      radius={[8, 8, 0, 0]}
                      barSize={48}
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={BAR_COLORS[index % BAR_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel recent-panel">
              <div className="panel-header">
                <div>
                  <h3>Recent Tasks</h3>
                  <p className="panel-subtitle">Your latest saved tasks</p>
                </div>

                {onNavigate && (
                  <button
                    type="button"
                    className="text-action-btn"
                    onClick={() => onNavigate("tasks")}
                  >
                    View all <ArrowRight size={13} />
                  </button>
                )}
              </div>

              {recentTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <ClipboardList size={22} />
                  </div>
                  <p>No tasks available yet.</p>
                  {onNavigate && (
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => onNavigate("tasks")}
                    >
                      Create your first task <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="task-list">
                  {recentTasks.map((task) => (
                    <div
                      className={`task-row ${task.completed ? "is-completed" : ""}`}
                      key={task.id}
                    >
                      <div className="task-row-content">
                        <h4>{task.name}</h4>
                        <div className="task-meta">
                          <span className={getPriorityClass(task.priority)}>
                            {task.priority} Priority
                          </span>
                        </div>
                      </div>

                      <span
                        className={
                          task.completed
                            ? "status completed"
                            : "status pending"
                        }
                      >
                        {task.completed ? "Completed" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}

export default Dashboard;
