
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
        <CheckSquare size={27} />
        <h2>TaskMate</h2>
      </div>

      <p className="menu-title">MENU</p>

      <nav>
        {menu.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="nav-item">
          <Settings size={19} />
          Settings
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
