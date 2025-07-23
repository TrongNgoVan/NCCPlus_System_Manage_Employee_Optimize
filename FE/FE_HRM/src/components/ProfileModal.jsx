import React from "react";

const ProfileModal = ({ user, open, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="modal"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.7)",
        zIndex: 2000,
      }}
      onClick={onClose}
    >
      <div
        className="modal-content"
        style={{
          background: "white",
          borderRadius: 16,
          padding: 32,
          minWidth: 320,
          maxWidth: 400,
          boxShadow: "0 4px 32px rgba(0,0,0,0.3)",
          position: "relative",
        }}
        onClick={e => e.stopPropagation()}
      >
        <button
          style={{
            position: "absolute",
            top: 12,
            right: 16,
            background: "none",
            border: "none",
            fontSize: 28,
            color: "#888",
            cursor: "pointer",
          }}
          onClick={onClose}
        >
          &times;
        </button>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          {user.img ? (
            <img
              src={user.img.startsWith("http") ? user.img : `http://localhost:8081/${user.img.replace(/^\//, "")}`}
              alt="avatar"
              style={{ width: 200, height: 200, borderRadius: "50%", objectFit: "cover", marginBottom: 16 }}
            />
          ) : (
            <div style={{ width: 120, height: 120, borderRadius: "50%", background: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, color: "#1e3a8a", margin: "0 auto 16px" }}>
              {(user.firstName?.charAt(0).toUpperCase() || user.lastName?.charAt(0).toUpperCase() || "U")}
            </div>
          )}
          <h2 style={{ margin: 0 }}>{user.lastName} {user.firstName}</h2>
          <div style={{ color: "#6b7280", fontSize: 16 }}>{user.email}</div>
        </div>
        <div style={{ marginBottom: 8 }}><b>Quyền hạn:</b> {user.permission}</div>
        <div style={{ marginBottom: 8 }}><b>Vị trí:</b> {user.position}</div>
      </div>
    </div>
  );
};

export default ProfileModal; 