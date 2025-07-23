import React, { useState, useEffect } from "react";
import "../styles/Employee.css";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8080/api";

function formatVNDate(timeStr) {
  if (!timeStr) return "";
  let cleanStr = timeStr.replace(/(GMT|UTC|Z)/g, '').trim();
  if (cleanStr.match(/^[A-Za-z]{3},/)) {
    const parts = cleanStr.split(' ');
    const day = parts[1];
    const month = {
      Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
      Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'
    }[parts[2]];
    const year = parts[3];
    const time = parts[4];
    cleanStr = `${year}-${month}-${day}T${time}`;
  }
  const date = new Date(cleanStr);
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${d}/${m}/${y} ${h}:${min}:${s}`;
}

const Employee = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" | "edit"
  const [modalForm, setModalForm] = useState({ firstName: "", lastName: "", email: "" });
  const [modalError, setModalError] = useState({ firstName: "", lastName: "", email: "" });
  const [editingEmail, setEditingEmail] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  // State cho phân trang và sort
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 30;
  const [sortType, setSortType] = useState("name-asc"); // 'name-asc', 'name-desc'

  const openAddModal = () => {
    setModalMode("add");
    setModalForm({ firstName: "", lastName: "", email: "" });
    setModalError({ firstName: "", lastName: "", email: "" });
    setShowModal(true);
    setEditingEmail(null);
  };
  const openEditModal = (emp) => {
    setModalMode("edit");
    // Check if we already have firstName and lastName
    if (emp.firstName !== undefined && emp.lastName !== undefined) {
      setModalForm({ 
        firstName: emp.firstName || '', 
        lastName: emp.lastName || '', 
        email: emp.email 
      });
    } else if (emp.name) {
      // If we only have name, split it
      const nameParts = emp.name.split(" ");
      const lastName = nameParts.pop() || ''; // Get last word as lastName
      const firstName = nameParts.join(" ") || ''; // Rest is firstName
      setModalForm({ firstName, lastName, email: emp.email });
    } else {
      // If we have neither, initialize empty
      setModalForm({ 
        firstName: '', 
        lastName: '', 
        email: emp.email 
      });
    }
    setModalError({ firstName: "", lastName: "", email: "" });
    setShowModal(true);
    setEditingEmail(emp.email);
  };
  const closeModal = () => {
    setShowModal(false);
    setEditingEmail(null);
  };
  const handleModalChange = (e) => {
    setModalForm({ ...modalForm, [e.target.name]: e.target.value });
  };
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    let error = { firstName: "", lastName: "", email: "" };
    let hasError = false;
    if (!modalForm.firstName) {
      error.firstName = "Tên không được để trống";
      hasError = true;
    }
    if (!modalForm.lastName) {
      error.lastName = "Họ không được để trống";
      hasError = true;
    }
    if (!modalForm.email) {
      error.email = "Email không được để trống";
      hasError = true;
    }
    setModalError(error);
    if (hasError) return;
    try {
      let url = `${API_BASE}/employee`;
      let method = "POST";
      let body = { 
        firstName: modalForm.firstName,
        lastName: modalForm.lastName,
        email: modalForm.email 
      };
      if (modalMode === "edit" && editingEmail) {
        url = `${API_BASE}/employee/${editingEmail}`;
        method = "PUT";
      }
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        reloadEmployees();
      } else {
        alert("Lỗi khi lưu nhân viên");
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };
  const handleDelete = async (email) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa nhân viên này?")) return;
    try {
      const res = await fetch(`${API_BASE}/employee/${email}`, { method: "DELETE" });
      if (res.ok) {
        reloadEmployees();
      } else {
        alert("Lỗi khi xóa nhân viên");
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };
  const reloadEmployees = () => {
    fetch(`${API_BASE}/employee`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setEmployees(data);
          setFilteredEmployees(data);
        } else {
          setEmployees([]);
          setFilteredEmployees([]);
        }
      });
  };

  // Hàm đồng bộ dữ liệu nhân viên
  const handleSyncEmployees = async () => {
    setSyncing(true);
    setSyncMessage("");
    const body = {
      serviceUrl: "http://localhost:8081/api/employees/sync_checkin"
    };
    try {
      const res = await fetch("http://localhost:8080/api/employee/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      const data = await res.text();
      setSyncing(false);
      setSyncMessage(data);
      setTimeout(() => {
        setSyncMessage("");
        reloadEmployees();
      }, 1500);
    } catch (err) {
      setSyncing(false);
      setSyncMessage("Lỗi: " + err);
      setTimeout(() => setSyncMessage(""), 1500);
    }
  };

  useEffect(() => {
    const userStr = sessionStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    try {
      setCurrentUser(JSON.parse(userStr));
    } catch {
      sessionStorage.removeItem("user");
      navigate("/login");
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    fetch(`${API_BASE}/employee`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setEmployees(data);
          setFilteredEmployees(data);
        } else {
          setEmployees([]);
          setFilteredEmployees([]);
        }
      });
  }, [currentUser]);

  // Effect: Filter employees
  useEffect(() => {
    let filtered = [...employees];
    if (searchTerm) filtered = filtered.filter((emp) => {
      const searchLower = searchTerm.toLowerCase();
      const firstName = (emp.firstName || '').toLowerCase();
      const lastName = (emp.lastName || '').toLowerCase();
      const email = (emp.email || '').toLowerCase();
      return firstName.includes(searchLower) || 
             lastName.includes(searchLower) || 
             email.includes(searchLower);
    });
    if (statusFilter !== "all") filtered = filtered.filter((emp) => emp.status === statusFilter);
    // Sắp xếp theo tên
    if (sortType === "name-asc") {
      filtered.sort((a, b) => (a.lastName || "").localeCompare(b.lastName || ""));
    } else if (sortType === "name-desc") {
      filtered.sort((a, b) => (b.lastName || "").localeCompare(a.lastName || ""));
    }
    setFilteredEmployees(filtered);
    setCurrentPage(1); // Reset về trang 1 khi filter/sort thay đổi
  }, [employees, searchTerm, statusFilter, sortType]);

  // Phân trang
  const totalPages = Math.ceil(filteredEmployees.length / pageSize);
  const pagedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="layout-root employee-page">
      <Sidebar user={currentUser} onLogout={handleLogout} />
      <div className="main-area">
        <div className="main-content-scroll">
          {/* Loading overlay khi đồng bộ */}
          {syncing && (
            <div style={{ position: 'fixed', zIndex: 2000, left: 0, top: 0, width: '100vw', height: '100vh', background: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ background: '#fff', padding: 32, borderRadius: 10, boxShadow: '0 2px 16px rgba(0,0,0,0.12)', fontSize: 20, color: '#319795', fontWeight: 500 }}>
                Đang đồng bộ dữ liệu nhân viên...
              </div>
            </div>
          )}
          {/* Form thông báo kết quả đồng bộ */}
          {syncMessage && (
            <div style={{ position: 'fixed', zIndex: 2100, left: 0, top: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ background: '#fff', padding: 32, borderRadius: 10, boxShadow: '0 2px 16px rgba(0,0,0,0.18)', fontSize: 18, color: '#2d3748', minWidth: 320, textAlign: 'center' }}>
                {syncMessage}
              </div>
            </div>
          )}
          <div className="employee-header">
            <div className="left-section">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="status-filter-group">
                <button
                  className={`status-tab${statusFilter === "all" ? " active" : ""}`}
                  onClick={() => setStatusFilter("all")}
                >
                  All
                </button>
                <button
                  className={`status-tab${statusFilter === "active" ? " active" : ""}`}
                  onClick={() => setStatusFilter("active")}
                >
                  Active
                </button>
                <button
                  className={`status-tab${statusFilter === "inactive" ? " active" : ""}`}
                  onClick={() => setStatusFilter("inactive")}
                >
                  Inactive
                </button>
              </div>
              <div className="filter-group">
                <label>Sort by:</label>
                <select className="filter-select" value={sortType} onChange={e => setSortType(e.target.value)}>
                  <option value="name-asc">Name A-Z</option>
                  <option value="name-desc">Name Z-A</option>
                </select>
              </div>
            </div>
            <div className="right-section">
              <button className="btn btn-primary" onClick={handleSyncEmployees} style={{ minWidth: 180, background: '#805ad5', color: 'white' }}>
                Đồng bộ dữ liệu nhân viên
              </button>
              <button className="btn btn-primary" onClick={openAddModal}>
                + Add Employee
              </button>
            </div>
          </div>
          <div className="employee-table">
            <table>
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Avatar</th>
                  <th>FirstName</th>
                  <th>LastName</th>
                  <th>Email</th>
                  <th>Permission</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="no-data">Không có nhân viên nào</td>
                  </tr>
                ) : (
                  pagedEmployees.map((emp, index) => (
                    <tr key={emp.id || emp.email}>
                      <td>{(currentPage - 1) * pageSize + index + 1}</td>
                      <td>
                        <div className="avatar-circle">
                          {emp.avatar ? (
                            <img src={emp.avatar} alt={`${emp.firstName} ${emp.lastName}`} />
                          ) : (
                            <span>👤</span>
                          )}
                        </div>
                      </td>
                      <td>{emp.firstName || ''}</td>
                      <td>{emp.lastName || ''}</td>
                      <td>{emp.email}</td>
                      <td>{emp.permission || emp.permision || ''}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn btn-edit" onClick={() => openEditModal(emp)}>Sửa</button>
                          <button className="btn btn-delete" onClick={() => handleDelete(emp.email)}>Xóa</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Thêm phân trang dưới bảng */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '24px 0', gap: 4 }}>
            <button className="btn" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
              First
            </button>
            <button className="btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum =>
              (Math.abs(pageNum - currentPage) <= 2 || pageNum === 1 || pageNum === totalPages) ? (
                <button
                  key={pageNum}
                  className={"btn" + (pageNum === currentPage ? " btn-primary" : "")}
                  style={{ minWidth: 36, fontWeight: pageNum === currentPage ? 700 : 400 }}
                  onClick={() => setCurrentPage(pageNum)}
                  disabled={pageNum === currentPage}
                >
                  {pageNum}
                </button>
              ) : (
                (pageNum === currentPage - 3 || pageNum === currentPage + 3) ? <span key={pageNum}>...</span> : null
              )
            )}
            <button className="btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
              Next
            </button>
            <button className="btn" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>
              Last
            </button>
          </div>
          {/* Modal Thêm/Sửa */}
          {showModal && (
            <div className="modal" style={{ display: "block" }}>
              <div className="modal-content">
                <div className="modal-header">
                  <h2 className="modal-title">{modalMode === "add" ? "Thêm nhân viên" : "Sửa nhân viên"}</h2>
                  <span className="close" onClick={closeModal}>&times;</span>
                </div>
                <form onSubmit={handleModalSubmit}>
                  <div className="form-group">
                    <label htmlFor="empFirstName">FirstName *</label>
                    <input type="text" id="empFirstName" name="firstName" value={modalForm.firstName} onChange={handleModalChange} required />
                    <div className="error-message">{modalError.firstName}</div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="empLastName">LastName *</label>
                    <input type="text" id="empLastName" name="lastName" value={modalForm.lastName} onChange={handleModalChange} required />
                    <div className="error-message">{modalError.lastName}</div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="empEmail">Email *</label>
                    <input type="email" id="empEmail" name="email" value={modalForm.email} onChange={handleModalChange} required disabled={modalMode === "edit"} />
                    <div className="error-message">{modalError.email}</div>
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="btn btn-primary">Save</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Employee; 