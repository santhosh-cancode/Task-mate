import React from "react";
import {
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  CheckSquare
} from "lucide-react";

function Sidebar({ page, setPage }) {
  const menu = [
    { name: "Dashboard", id: "dashboard", icon: LayoutDashboard },
    { name: "My Tasks", id: "tasks", icon: ListTodo },
    { name: "Calendar", id: "calendar", icon: CalendarDays },
    { name: "Analytics", id: "analytics", icon: ChartNoAxesCombined }
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon">
          <CheckSquare size={21} />
        </div>
        <div>
          <h2>TaskMate</h2>
          <span className="logo-subtitle">Productivity Suite</span>
        </div>
      </div>

      <p className="menu-title">MENU</p>

      <nav className="sidebar-nav">
        {menu.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
              title={item.name}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          className={`nav-item ${page === "settings" ? "active" : ""}`}
          onClick={() => setPage("settings")}
          title="Settings"
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
