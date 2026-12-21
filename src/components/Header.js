import React from "react";
import { Search, X } from "lucide-react";

const PAGE_META = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Manage your work and stay productive."
  },
  tasks: {
    title: "My Tasks",
    subtitle: "Organize, prioritize, and complete your tasks."
  },
  calendar: {
    title: "Calendar",
    subtitle: "Plan deadlines and manage daily schedules."
  },
  analytics: {
    title: "Analytics",
    subtitle: "Insights into your productivity and completion pace."
  },
  settings: {
    title: "Settings",
    subtitle: "Customize your workspace and account preferences."
  }
};

function Header({ page = "dashboard", searchQuery = "", onSearchChange }) {
  const meta = PAGE_META[page] || PAGE_META.dashboard;

  return (
    <header className="header">
      <div className="header-title-group">
        <h2>{meta.title}</h2>
        <p>{meta.subtitle}</p>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            aria-label="Search tasks"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange && onSearchChange("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
