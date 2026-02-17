import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function Layout() {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(prev => !prev);

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <Sidebar isOpen={isOpen} toggleSidebar={setIsOpen} />

      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={toggle} />}

      {/* Main area */}
      <div className={`main-area ${isOpen ? "main-area-shift" : ""}`}>
        <Header toggleSidebar={toggle} />

        {/* Scrollable content only */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
