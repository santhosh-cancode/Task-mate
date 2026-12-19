import React from "react";
import { Bell, Search } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="header-title-group">
        <h2>Dashboard</h2>
        <p>Manage your work and stay productive.</p>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search tasks..." />
        </div>

        <button className="notification" aria-label="Notifications">
          <Bell size={18} />
          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="avatar">S</div>
          <span>Santhosh</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
