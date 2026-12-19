
import React, { useEffect, useState } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from "recharts";

const API = "http://127.0.0.1:5000";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b"];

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
          <div className="stat-top">Total Tasks</div>
          <h2>{total}</h2>
          <p>All tasks created</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">Completed</div>
          <h2>{completed}</h2>
          <p>Finished tasks</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">Pending</div>
          <h2>{pending}</h2>
          <p>Remaining tasks</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">Completion Rate</div>
          <h2>{percentage}%</h2>
          <p>Overall progress</p>
        </div>

      </div>

      <div className="dashboard-grid">

        <section className="panel">
          <h3>Task Completion</h3>
          <p>Completed vs pending tasks</p>

          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h3>Priority Distribution</h3>
          <p>Tasks by priority level</p>

          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="tasks"
                  fill="#2563eb"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

      </div>

    </main>
  );
}

export default Analytics;
