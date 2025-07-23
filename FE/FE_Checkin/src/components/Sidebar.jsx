import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/Sidebar.css";

const Sidebar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const menu = [
    { label: "Trang chủ", icon: "🏠", path: "/" },
    // Các mục quản lý chỉ cho admin
    ...(user?.permission === "admin"
      ? [
          { label: "Quản lý chi nhánh", icon: "🏢", path: "/branch" },
          { label: "Quản lý nhân viên", icon: "👤", path: "/employee" },
        ]
      : []),
  ];
  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-logo">NCCPLUS</div>
        {/* <div className="sidebar-logo">
          <img src="/Logo.svg" alt="NCC Plus Logo" style={{ width: 120, height: 'auto', display: 'block', margin: '0 auto' }} />
        </div> */}
        {/* Avatar và thông tin user */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 12 }}>
       
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#319795', marginBottom: 8 }}>
          {(
                            <span>👤</span>
                          )}
            {/* {( user?.lastName?.charAt(0).toUpperCase() || 'U')} */}
          </div>
          <div className="sidebar-user-name-top" style={{ textAlign: 'center', paddingLeft: 0, marginBottom: 4 , fontSize: 20}}>
            {user ? `${user.firstName || ''} ${user.lastName || ''}` : user?.email || "User"}
          </div>
          <div style={{ textAlign: 'center', color: '#718096', fontSize: 16 }}>
            {user?.permission || user?.permision || ''}
          </div>
        </div>
        <nav className="sidebar-menu">
          {menu.map((item) => (
            <div
              key={item.path}
              className={`sidebar-menu-item${location.pathname === item.path ? " active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <span className="sidebar-menu-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
      </div>
      <div className="sidebar-logout-wrapper">
        <button className="sidebar-logout-btn" onClick={onLogout}>Đăng xuất</button>
      </div>
    </aside>
  );
};

export default Sidebar; 