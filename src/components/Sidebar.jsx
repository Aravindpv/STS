import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo_new.png";

export default function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { path: "/getAllCampaigns", icon: "fa-gauge", label: "All Campaigns" },
    { path: "/createAudioFile", icon: "fa-microphone", label: "Create Audio File" },
    { path: "/layout", icon: "fa-people-roof", label: "Create Campaign" },
    { path: "/reports", icon: "fa-magnifying-glass-chart", label: "Reports" },
    { path: "/docAnalysis", icon: "fa-solid fa-book", label: "Document Analysis" }
  ];

  const manageItems = [
    { path: "/manage/download-mobile-numbers", label: "Download Mobile Numbers" },
    { path: "/manage/exclude-keywords", label: "Exclude Keywords" },
    { path: "/manage/mobile-attributes", label: "Mobile Attributes" },
  ];

  const [isManageOpen, setIsManageOpen] = useState(false);

  // Open Manage submenu if current route matches
 useEffect(() => {
  // Open submenu if current path is in Manage items, otherwise close it
  if (manageItems.some(item => item.path === location.pathname)) {
    setIsManageOpen(true);
  } else {
    setIsManageOpen(false);
  }
}, [location.pathname]);


  // Close submenu on mobile when sidebar collapses
  useEffect(() => {
    if (!isOpen) setIsManageOpen(false);
  }, [isOpen]);

  const closeOnMobile = () => {
    if (window.innerWidth <= 768) toggleSidebar(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <img src={logo} className="sidebar-logo-img" alt="logo" />
        <span className="logo-title">Sentlysis</span>
      </div>

      {/* Main Menu */}
      <div className="sidebar-menu">
        {menuItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className="sidebar-item"
            onClick={closeOnMobile}
          >
            <i className={`fa-solid ${item.icon}`} />
            <span className="menu-text">{item.label}</span>
          </NavLink>
        ))}

        {/* Manage */}
        <div
          className={`sidebar-item manage-item ${
            manageItems.some(i => i.path === location.pathname) ? "active" : ""
          }`}
          onClick={() => setIsManageOpen(prev => !prev)}
        >
          <i className="fa-solid fa-gear" />
          <span className="menu-text">Manage</span>
          <i
            className={`fa-solid ${
              isManageOpen ? "fa-chevron-up" : "fa-chevron-down"
            } manage-arrow`}
          />
        </div>

        {isManageOpen && (
          <div className="submenu">
            {manageItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className="submenu-item"
                onClick={closeOnMobile}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="sidebar-bottom">
        <button className="sidebar-item logout-btn" onClick={handleLogout}>
          <i className="fas fa-sign-out-alt" />
          {isOpen && <span className="menu-text">Logout</span>}
        </button>
      </div>
    </div>
  );
}
