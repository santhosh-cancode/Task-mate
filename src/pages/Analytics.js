import React, { useEffect, useState } from "react";
import {
  ListTodo,
  CheckCircle,
  Clock,
  TrendingUp
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis
} from "recharts";

const API = "https://santhoshsakthivel.pythonanywhere.com";

const COLORS = ["#10b981", "#6366f1", "#f59e0b"];
const PRIORITY_COLORS = ["#e11d48", "#f59e0b", "#10b981"];

function Analytics() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("taskmate_token");

        const response = await fetch(`${API}/tasks`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Unable to load tasks");
        }

        const data = await response.json();
        setTasks(data);

      } catch (error) {
        console.error("Analytics error:", error);
      }
    };

    fetchTasks();
  }, []);

  const total = tasks.length;

  const completed = tasks.filter(
    task => Boolean(task.completed)
  ).length;

  const pending = total - completed;

  const percentage = total
    ? Math.round((completed / total) * 100)
    : 0;

  const statusData = [
    { name: "Completed", value: completed },
    { name: "Pending", value: pending }
  ];

  const priorityData = ["High", "Medium", "Low"].map(priority => ({
    name: priority,
    tasks: tasks.filter(task => task.priority === priority).length
  }));

  return (
    <main className="dashboard">

      <div className="welcome">
        <h2>Analytics</h2>
        <p>Understand your productivity.</p>
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Tasks</span>
            <div className="stat-icon" style={{ background: "#eef2ff" }}>
              <ListTodo size={20} color="#4f46e5" />
            </div>
          </div>
          <h2>{total}</h2>
          <p>All tasks created</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Completed</span>
            <div className="stat-icon" style={{ background: "#ecfdf5" }}>
              <CheckCircle size={20} color="#059669" />
            </div>
          </div>
          <h2>{completed}</h2>
          <p>Finished tasks</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Pending</span>
            <div className="stat-icon" style={{ background: "#fffbeb" }}>
              <Clock size={20} color="#d97706" />
            </div>
          </div>
          <h2>{pending}</h2>
          <p>Remaining tasks</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Completion Rate</span>
            <div className="stat-icon" style={{ background: "#eff6ff" }}>
              <TrendingUp size={20} color="#2563eb" />
            </div>
          </div>
          <h2>{percentage}%</h2>
          <p>Overall progress</p>
        </div>

      </div>

      <div className="dashboard-grid">

        <section className="panel">
          <h3>Task Completion</h3>
          <p className="panel-subtitle">Completed vs pending tasks</p>

          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={98}
                  paddingAngle={4}
                  cornerRadius={6}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                      stroke="none"
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e9f2",
                    borderRadius: "12px",
                    boxShadow: "0 10px 24px -4px rgba(15, 23, 42, 0.1)",
                    fontSize: "13px",
                    color: "#0f172a"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-legend">
            {statusData.map((entry, index) => (
              <span className="chart-legend-item" key={entry.name}>
                <span
                  className="chart-legend-dot"
                  style={{ background: COLORS[index] }}
                />
                {entry.name}: {entry.value}
              </span>
            ))}
          </div>
        </section>

        <section className="panel">
          <h3>Priority Distribution</h3>
          <p className="panel-subtitle">Tasks by priority level</p>

          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityData}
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
                  {priorityData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-legend">
            {priorityData.map((entry, index) => (
              <span className="chart-legend-item" key={entry.name}>
                <span
                  className="chart-legend-dot"
                  style={{ background: PRIORITY_COLORS[index] }}
                />
                {entry.name}: {entry.tasks}
              </span>
            ))}
          </div>
        </section>

      </div>

    </main>
  );
}

export default Analytics;
