import React, { useEffect, useState } from "react";
import {
  CheckCircle,
  Clock,
  ListTodo,
  AlertCircle,
  Target,
  ClipboardList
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

const API = "https://santhoshsakthivel.pythonanywhere.com";

const BAR_COLORS = ["#10b981", "#f59e0b", "#e11d48"];

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("taskmate_token");

      const response = await fetch(`${API}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Unable to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Today's date
  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  // Statistics
  const total = tasks.length;

  const completed = tasks.filter(
    task => Boolean(task.completed)
  ).length;

  const pending = total - completed;

  const overdue = tasks.filter(
    task =>
      !task.completed &&
      task.due_date &&
      task.due_date < today
  ).length;

  const completionRate = total
    ? Math.round((completed / total) * 100)
    : 0;

  const chartData = [
    { name: "Completed", tasks: completed },
    { name: "Pending", tasks: pending },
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
        <h2>Welcome back, Santhosh! 👋</h2>
        <p>Here is your productivity overview.</p>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">

            <StatCard
              title="Total Tasks"
              value={total}
              icon={<ListTodo size={20} color="#4f46e5" />}
              color="#eef2ff"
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
              icon={<AlertCircle size={20} color="#e11d48" />}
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
              <span>{pending} remaining</span>
            </div>

          </section>

          <div className="dashboard-grid">

            <section className="panel chart-panel">

              <h3>Task Overview</h3>
              <p className="panel-subtitle">Live statistics from your tasks</p>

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
                <span className="count-pill">{recentTasks.length}</span>
              </div>

              {recentTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <ClipboardList size={22} />
                  </div>
                  <p>No tasks available.</p>
                </div>
              ) : (
                <div className="task-list">
                  {recentTasks.map(task => (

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

                      <span className={
                        task.completed
                          ? "status completed"
                          : "status pending"
                      }>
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
