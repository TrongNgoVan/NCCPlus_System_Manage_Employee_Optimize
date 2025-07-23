import React, { useState, useEffect, useRef } from "react";
import "../styles/Home.css";
import ProfileModal from "../components/ProfileModal";

const API_URL = "http://localhost:8081/api";

function Home() {
  // State
  const [section, setSection] = useState("employees");
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [modalData, setModalData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    positon: "",
    permision: "",
    img: "",
    imgFile: null,
  });
  const [modalLoading, setModalLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Sẵn sàng");
  const [syncClass, setSyncClass] = useState("status status-synced");
  const [syncBtnLoading, setSyncBtnLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: "", type: "info" });
  const [user, setUser] = useState({ firstName: "", lastName: "", permission: "", img: "" });
  const [showProfile, setShowProfile] = useState(false);

  const imgPreviewRef = useRef();

  // Load user & employees on mount
  useEffect(() => {
    const token = sessionStorage.getItem("hrm_token");
    console.log('Token:', token);
  
    const userStr = sessionStorage.getItem("hrm_user");
    if (!token || !userStr) {
      window.location.href = "/login";
      return;
    }
    let userObj = JSON.parse(userStr);
    console.log("User from sessionStorage:", userObj);
    setUser(userObj);
    fetchEmployees();
    // eslint-disable-next-line
  }, []);

  // Notification auto-hide
  useEffect(() => {
    if (notification.show) {
      const t = setTimeout(() => setNotification({ ...notification, show: false }), 3000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  // Fetch employees
  const fetchEmployees = async () => {
    const token = sessionStorage.getItem("hrm_token");
    try {
      const res = await fetch(`${API_URL}/employees`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      let employeesArr = [];
      if (Array.isArray(data)) {
        employeesArr = data;
      } else if (data.success) {
        employeesArr = data.employees;
      } else {
        showNotification("Lỗi tải dữ liệu: " + (data.message || "Không xác định"), "error");
      }
      // Convert name to firstName/lastName if needed
      employeesArr = employeesArr.map(emp => ({
        ...emp,
      }));
      setEmployees(employeesArr);
    } catch (e) {
      showNotification("Lỗi kết nối: " + e.message, "error");
    }
  };

  // Notification
  const showNotification = (message, type = "info") => {
    setNotification({ show: true, message, type });
  };

  // Section switch
  const handleSection = (sec) => setSection(sec);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("hrm_token");
    sessionStorage.removeItem("hrm_user");
    window.location.href = "/login";
  };

  // Modal open/close
  const openAddModal = () => {
    setEditing(null);
    setModalData({
      firstName: "",
      lastName: "",
      email: "",
      positon: "",
      permision: "",
      img: "",
      imgFile: null,
    });
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditing(emp);
    setModalData({
      firstName: emp.firstName || "",
      lastName: emp.lastName || "",
      email: emp.email,
      positon: emp.positon || "",
      permision: emp.permision,
      img: emp.img || "",
      imgFile: null,
    });
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  // Modal form change
  const handleModalChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "img") {
      setModalData((d) => ({
        ...d,
        imgFile: files[0],
      }));
      if (files[0]) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (imgPreviewRef.current) imgPreviewRef.current.src = ev.target.result;
        };
        reader.readAsDataURL(files[0]);
      } else {
        if (imgPreviewRef.current) imgPreviewRef.current.src = "";
      }
    } else {
      setModalData((d) => ({
        ...d,
        [name]: value,
      }));
    }
  };

  // Modal submit
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    const token = sessionStorage.getItem("hrm_token");
    try {
      // Chuẩn bị form-data
      const formData = new FormData();
      const employeeBody = {
        firstName: modalData.firstName,
        lastName: modalData.lastName,
        email: modalData.email,
        positon: modalData.positon,
        permision: modalData.permision
      };
      formData.append("employee", JSON.stringify(employeeBody));
      if (modalData.imgFile) {
        formData.append("img", modalData.imgFile);
      }
      let url = `${API_URL}/employees`;
      let method = "POST";
      if (editing && editing.email) {
        url = `${API_URL}/employees/${editing.email}`;
        method = "PUT";
      }
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      if (res.ok) {
        showNotification(editing ? "Cập nhật thành công!" : "Thêm nhân viên thành công!", "success");
        fetchEmployees();
        closeModal();
      } else {
        showNotification("Lỗi: " + res.statusText, "error");
      }
    } catch (e) {
      showNotification("Lỗi kết nối: " + e.message, "error");
    } finally {
      setModalLoading(false);
    }
  };

  // Delete employee
  const handleDelete = async (idx) => {
    const emp = employees[idx];
    if (!emp || !emp.email) {
      showNotification("Không tìm thấy email để xóa!", "error");
      return;
    }
    const token = sessionStorage.getItem("hrm_token");
    if (!window.confirm("Bạn có chắc chắn muốn xóa nhân viên này?")) return;
    try {
      const res = await fetch(`${API_URL}/employees/${emp.email}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        showNotification("Xóa nhân viên thành công!", "success");
        fetchEmployees();
      } else {
        showNotification("Lỗi: " + res.statusText, "error");
      }
    } catch (e) {
      showNotification("Lỗi kết nối: " + e.message, "error");
    }
  };

  // Sync data
  const handleSync = async () => {
    setSyncStatus("ĐANG ĐỒNG BỘ...");
    setSyncClass("status status-syncing");
    setSyncBtnLoading(true);
    showNotification("Đang đồng bộ dữ liệu với Service AI...", "info");
    try {
      const res = await fetch(`${API_URL}/employees/sync_ai`, {
        method: "POST",
      });
      const text = await res.text();
      if (res.ok) {
        setSyncStatus("ĐỒNG BỘ THÀNH CÔNG");
        setSyncClass("status status-synced");
        showNotification(text || "Đồng bộ thành công!", "success");
      } else {
        setSyncStatus("LỖI ĐỒNG BỘ");
        setSyncClass("status status-error");
        showNotification(text || "Lỗi đồng bộ!", "error");
      }
    } catch (e) {
      setSyncStatus("LỖI KẾT NỐI");
      setSyncClass("status status-error");
      showNotification("Lỗi kết nối: " + e.message, "error");
    } finally {
      setSyncBtnLoading(false);
    }
  };

  // Avatar render helper
  const renderAvatar = (emp) => {
    if (emp.img && emp.img.trim() !== "") {
      let imgSrc = emp.img;
      if (!imgSrc.startsWith("http")) {
        imgSrc = "http://localhost:8081/" + (imgSrc.startsWith("/") ? imgSrc.slice(1) : imgSrc);
      }
      return <img src={imgSrc} className="table-avatar" alt="avatar" />;
    }
    // Use first letter of firstName or lastName
    const letter = (emp.firstName && emp.firstName.charAt(0).toUpperCase()) || (emp.lastName && emp.lastName.charAt(0).toUpperCase()) || "?";
    return (
      <div className="table-avatar">
        {letter}
      </div>
    );
  };

  // User avatar
  const renderUserAvatar = () => {
  let imgSrc = user.img;
  if (imgSrc && !imgSrc.startsWith("http")) {
    imgSrc = "http://localhost:8081" + (imgSrc.startsWith("/") ? "" : "/") + imgSrc;
  }
  if (imgSrc && imgSrc.trim() !== "") {
    return <img src={imgSrc} alt="avatar" />;
  }
  return (user.firstName?.charAt(0).toUpperCase() || user.lastName?.charAt(0).toUpperCase() || "U");
};

  console.log('User object for header:', user);
  return (
    <div className="app-bg">
      <div className="main-container">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-header">
            <div className="sidebar-logo">
              <img src="/Logo.svg" alt="NCC Logo" />
              <div>
                <h2>NCC Plus</h2>
                <div className="sidebar-subtitle">HRM System</div>
              </div>
            </div>
          </div>
          <ul className="sidebar-menu">
            <li>
              <a
                href="#"
                className={section === "employees" ? "active" : ""}
                onClick={() => handleSection("employees")}
              >
                <i className="fas fa-users"></i>
                <span>Quản lý nhân viên</span>
              </a>
            </li>
            <li>
              <a
                href="#"
                className={section === "sync" ? "active" : ""}
                onClick={() => handleSection("sync")}
              >
                <i className="fas fa-sync-alt"></i>
                <span>Đồng bộ dữ liệu</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {/* Header */}
          <div className="header">
            <h1 id="pageTitle">
              {section === "employees" ? "Quản lý nhân viên" : "Đồng bộ dữ liệu"}
            </h1>
            <div className="user-info">
              <div className="user-avatar" id="userAvatar">
                {renderUserAvatar()}
              </div>
              <div>
                <div id="userName">{user.lastName} {user.firstName}</div>
              </div>
              <button className="btn" style={{ marginLeft: 12 }} onClick={() => setShowProfile(true)}>
                <i className="fas fa-user"></i> Profile
              </button>
              <button className="logout-btn" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i>
                Đăng xuất
              </button>
            </div>
          </div>

          {/* Employees Section */}
          {section === "employees" && (
            <div id="employeesSection">
              <div className="content-card">
                <div className="card-header">
                  <h2 className="card-title">Danh sách nhân viên</h2>
                  <button className="btn btn-primary" onClick={openAddModal}>
                    <i className="fas fa-plus"></i>
                    Thêm nhân viên
                  </button>
                </div>
                <div className="table-container">
                  <table className="table" id="employeesTable">
                    <thead>
                      <tr>
                        <th>Ảnh</th>
                        <th>Họ tên</th>
                        <th>Email</th>
                        <th>Chức vụ</th>
                        <th>Quyền hạn</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody id="employeesTableBody">
                      {employees.map((emp, idx) => (
                        <tr key={idx}>
                          <td>{renderAvatar(emp)}</td>
                          <td>{(emp.lastName || "") + " " + (emp.firstName || "")}</td>
                          <td>{emp.email}</td>
                          <td>{emp.positon || "-"}</td>
                          <td>{emp.permision}</td>
                          <td>
                            <button
                              className="btn btn-warning"
                              style={{ marginRight: 5 }}
                              onClick={() => openEditModal(emp)}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => handleDelete(idx)}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sync Section */}
          {section === "sync" && (
            <div id="syncSection">
              <div className="content-card">
                <div className="card-header">
                  <h2 className="card-title">Đồng bộ dữ liệu</h2>
                  <div id="syncStatus" className={syncClass}>
                    {syncStatus}
                  </div>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <p>
                    Đồng bộ dữ liệu nhân viên sang Service AI để cập nhật hệ thống nhận diện khuôn mặt.
                  </p>
                </div>
                <button
                  className="btn btn-success"
                  id="syncBtn"
                  onClick={handleSync}
                  disabled={syncBtnLoading}
                >
                  {syncBtnLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Đang đồng bộ...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sync-alt"></i> Đồng bộ ngay
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Modal thêm/sửa nhân viên */}
          {showModal && (
            <div className="modal" style={{ display: "block" }} onClick={e => { if (e.target.className === "modal") closeModal(); }}>
              <div className="modal-content">
                <div className="modal-header">
                  <h3 className="modal-title" id="modalTitle">
                    {editing ? "Sửa nhân viên" : "Thêm nhân viên"}
                  </h3>
                  <button className="close" onClick={closeModal}>
                    &times;
                  </button>
                </div>
                <form onSubmit={handleModalSubmit} encType="multipart/form-data">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="modalFirstName">First Name *</label>
                      <input
                        type="text"
                        id="modalFirstName"
                        name="firstName"
                        required
                        value={modalData.firstName}
                        onChange={handleModalChange}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="modalLastName">Last Name *</label>
                      <input
                        type="text"
                        id="modalLastName"
                        name="lastName"
                        required
                        value={modalData.lastName}
                        onChange={handleModalChange}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="modalEmail">Email *</label>
                      <input
                        type="email"
                        id="modalEmail"
                        name="email"
                        required
                        value={modalData.email}
                        onChange={handleModalChange}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="modalPosition">Chức vụ</label>
                      <input
                        type="text"
                        id="modalPosition"
                        name="positon"
                        value={modalData.positon}
                        onChange={handleModalChange}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="modalPermission">Vị trí</label>
                      <select
                        id="modalPermission"
                        name="permision"
                        value={modalData.permision}
                        onChange={handleModalChange}
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="modalImg">Ảnh đại diện</label>
                      <input
                        type="file"
                        id="modalImg"
                        name="img"
                        accept="image/*"
                        onChange={handleModalChange}
                      />
                      <img
                        ref={imgPreviewRef}
                        src={modalData.img}
                        alt="Preview"
                        style={{
                          display:
                            modalData.img || modalData.imgFile ? "block" : "none",
                          maxWidth: 80,
                          marginTop: 8,
                          borderRadius: 8,
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ textAlign: "right", marginTop: 20 }}>
                    <button
                      type="button"
                      className="btn"
                      style={{ background: "#6b7280", color: "white", marginRight: 10 }}
                      onClick={closeModal}
                    >
                      Hủy
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                      <span>Lưu</span>
                      {modalLoading && <div className="loading" style={{ display: "inline-block", marginLeft: 8 }}></div>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Notification */}
          {notification.show && (
            <div className={`notification ${notification.type} show`}>
              {notification.message}
            </div>
          )}
        </div>
      </div>
      <ProfileModal user={user} open={showProfile} onClose={() => setShowProfile(false)} />
    </div>
  );
}

export default Home;