
import React, { useEffect, useState } from "react";
import {
  CheckCircle,
  Clock,
  ListTodo,
  AlertCircle,
  Target
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import StatCard from "../components/StatCard";

const API = "http://127.0.0.1:5000";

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

  return (
    <main className="dashboard">

      <div className="welcome">
        <h2>Welcome back, Santhosh! 👋</h2>
        <p>Here is your productivity overview.</p>
      </div>

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">

            <StatCard
              title="Total Tasks"
              value={total}
              icon={<ListTodo size={22} />}
              color="#dbeafe"
              description="All your tasks"
            />

            <StatCard
              title="Completed"
              value={completed}
              icon={<CheckCircle size={22} />}
              color="#dcfce7"
              description="Tasks finished"
            />

            <StatCard
              title="Pending"
              value={pending}
              icon={<Clock size={22} />}
              color="#fef3c7"
              description="Tasks remaining"
            />

            <StatCard
              title="Overdue"
              value={overdue}
              icon={<AlertCircle size={22} />}
              color="#fee2e2"
              description="Need attention"
            />

          </div>

          <section className="panel" style={{ marginBottom: 20 }}>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h3>
                <Target
                  size={19}
                  style={{
                    verticalAlign: "middle",
                    marginRight: 8
                  }}
                />
                Overall Progress
              </h3>

              <strong>{completionRate}%</strong>
            </div>

            <div style={{
              height: 10,
              background: "#e2e8f0",
              borderRadius: 20,
              marginTop: 18,
              overflow: "hidden"
            }}>
              <div style={{
                width: `${completionRate}%`,
                height: "100%",
                background: "#2563eb",
                borderRadius: 20,
                transition: "width 0.3s"
              }} />
            </div>

            <p style={{
              color: "#94a3b8",
              fontSize: 13,
              marginTop: 10
            }}>
              {completed} out of {total} tasks completed
            </p>

          </section>

          <div className="dashboard-grid">

            <section className="panel chart-panel">

              <h3>Task Overview</h3>
              <p>Live statistics from your tasks</p>

              <div className="chart">

                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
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

            <section className="panel recent-panel">

              <h3>Recent Tasks</h3>
              <p>Your latest saved tasks</p>

              {recentTasks.length === 0 && (
                <p style={{ marginTop: 20 }}>
                  No tasks available.
                </p>
              )}

              {recentTasks.map(task => (

                <div className="task-row" key={task.id}>

                  <div>
                    <h4>{task.name}</h4>
                    <span>{task.priority} Priority</span>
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

            </section>

          </div>
        </>
      )}

    </main>
  );
}

export default Dashboard;
