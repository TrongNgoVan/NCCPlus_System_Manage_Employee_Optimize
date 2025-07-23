import React, { useState, useEffect } from "react";
import "../styles/Home.css";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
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

const Home = () => {
  const navigate = useNavigate();
  // State
  const [currentUser, setCurrentUser] = useState(null);
  const [allEmployees, setAllEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [currentTab, setCurrentTab] = useState("all");
  const [branches, setBranches] = useState([]);
  const [devices, setDevices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [currentCheckId, setCurrentCheckId] = useState(null);
  const [selectedCheckIds, setSelectedCheckIds] = useState([]);
  const [selectMode, setSelectMode] = useState(false);
  const [showUpdateStatusModal, setShowUpdateStatusModal] = useState(false);
  const [showEditAllModal, setShowEditAllModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [minProb, setMinProb] = useState("");
  const [maxProb, setMaxProb] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("");

  // State cho phân trang và sort
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 30;
  const [sortType, setSortType] = useState("date-desc"); // 'date-desc', 'date-asc', 'name-asc', 'name-desc'

  // Modal form state
  const [modalStatus, setModalStatus] = useState("approve");
  const [modalEmployeeId, setModalEmployeeId] = useState("");
  const [editAllStatus, setEditAllStatus] = useState("");
  const [editAllEmployeeId, setEditAllEmployeeId] = useState("");

  // Effect: Check sessionStorage for user info on mount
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

  // Effect: Load employees, branches, devices, employees list
  useEffect(() => {
    if (!currentUser) return;
    // Set default dates trong tháng 7/2025
    setStartDate('2025-07-01');
    setEndDate('2025-07-31');
    // Log dữ liệu gửi đi
    const payload = {
      email: currentUser.email,
      permission: currentUser.permission,
    };
    console.log("Payload gửi lên /checkin/list:", payload);
    // Load employees checkin
    fetch(`${API_BASE}/checkin/list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((res) => {
        console.log("Response nhận được từ /checkin/list:", res);
        if (Array.isArray(res)) {
          setAllEmployees(res);
          setFilteredEmployees(res);
        } else {
          setAllEmployees([]);
          setFilteredEmployees([]);
        }
      });
    // Fetch branch list
    fetch(`${API_BASE}/branch`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBranches(data);
      });
    // Fetch device list
    fetch(`${API_BASE}/device`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDevices(data);
      });
    // Fetch employee list (name, email)
    fetch(`${API_BASE}/employee`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setEmployees(data);
        else setEmployees([]);
      });
  }, [currentUser]);

  // Effect: Filter employees
  useEffect(() => {
    let filtered = [...allEmployees];
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter((emp) => {
        const firstName = (emp.firstName || '').toLowerCase();
        const lastName = (emp.lastName || '').toLowerCase();
        const email = (emp.email || '').toLowerCase();
        return firstName.includes(searchLower) || 
               lastName.includes(searchLower) || 
               email.includes(searchLower);
      });
    }
    if (minProb) filtered = filtered.filter((emp) => emp.confident >= parseFloat(minProb));
    if (maxProb) filtered = filtered.filter((emp) => emp.confident <= parseFloat(maxProb));
    // Filter theo ngày
    if (startDate) filtered = filtered.filter((emp) => {
      if (!emp.time) return false;
      const empDate = new Date(emp.time);
      return empDate >= new Date(startDate);
    });
    if (endDate) filtered = filtered.filter((emp) => {
      if (!emp.time) return false;
      const empDate = new Date(emp.time);
      // endDate + 1 ngày để lấy hết ngày đó
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);
      return empDate < end;
    });
    if (typeFilter) filtered = filtered.filter((emp) => emp.type === typeFilter);
    if (branchFilter) filtered = filtered.filter((emp) => emp.branch && (emp.branch.id === branchFilter || emp.branchId === branchFilter));
    if (deviceFilter) filtered = filtered.filter((emp) => emp.device && (emp.device.id === deviceFilter || emp.deviceId === deviceFilter));
    // Lọc theo statusFilter
    if (statusFilter === "me" && currentUser) {
      filtered = filtered.filter((emp) => emp.email === currentUser.email);
    } else if (statusFilter === "pending") {
      filtered = filtered.filter((emp) => emp.status === "pending" || emp.status === "reject");
    } else if (statusFilter === "fake") {
      filtered = filtered.filter((emp) => emp.status === "fake");
    }
    // statusFilter === "all" thì không lọc
    // Sắp xếp
    if (sortType === "date-desc") {
      filtered.sort((a, b) => new Date(b.time) - new Date(a.time));
    } else if (sortType === "date-asc") {
      filtered.sort((a, b) => new Date(a.time) - new Date(b.time));
    } else if (sortType === "name-asc") {
      filtered.sort((a, b) => (a.lastName || "").localeCompare(b.lastName || ""));
    } else if (sortType === "name-desc") {
      filtered.sort((a, b) => (b.lastName || "").localeCompare(a.lastName || ""));
    }
    setFilteredEmployees(filtered);
    setCurrentPage(1); // Reset về trang 1 khi filter/sort thay đổi
  }, [
    allEmployees,
    searchTerm,
    minProb,
    maxProb,
    startDate,
    endDate,
    typeFilter,
    branchFilter,
    deviceFilter,
    statusFilter,
    sortType,
    currentUser,
  ]);

  // Phân trang
  const totalPages = Math.ceil(filteredEmployees.length / pageSize);
  const pagedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  // Refresh data
  const refreshData = () => {
    if (!currentUser) return;
    fetch(`${API_BASE}/checkin/list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: currentUser.email,
        permission: currentUser.permission,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAllEmployees(data);
          setFilteredEmployees(data);
        }
      });
    fetch(`${API_BASE}/branch`)
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setBranches(data));
    fetch(`${API_BASE}/device`)
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setDevices(data));
    fetch(`${API_BASE}/employee`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setEmployees(data);
        else setEmployees([]);
      });
  };

  // Tab
  const handleTab = (tab) => setCurrentTab(tab);

  // Select card
  const toggleSelectCard = (checkId) => {
    if (!selectMode) return;
    setSelectedCheckIds((prev) =>
      prev.includes(checkId)
        ? prev.filter((id) => id !== checkId)
        : [...prev, checkId]
    );
  };

  // Select all mode
  const handleSelectAll = () => {
    setSelectMode((prev) => !prev);
    if (selectMode) setSelectedCheckIds([]);
  };

  // Open modals
  const openUpdateStatusModal = (checkId) => {
    setCurrentCheckId(checkId);
    const check = allEmployees.find((emp) => emp.maCheck === checkId);
    setModalStatus(check?.status || "approve");
    setModalEmployeeId(check?.email || ""); // Gán mặc định là email gốc
    setShowUpdateStatusModal(true);
  };
  const closeUpdateStatusModal = () => setShowUpdateStatusModal(false);

  const openEditAllModal = () => {
    // Lấy mặc định status và email từ bản ghi đầu tiên được chọn (nếu có)
    let defaultEmail = "";
    let defaultStatus = "";
    if (selectedCheckIds.length > 0) {
      const firstCheck = allEmployees.find((emp) => emp.maCheck === selectedCheckIds[0]);
      defaultEmail = firstCheck?.email || "";
      defaultStatus = firstCheck?.status || "";
    }
    setEditAllStatus(defaultStatus);
    setEditAllEmployeeId(defaultEmail);
    setShowEditAllModal(true);
  };
  const closeEditAllModal = () => setShowEditAllModal(false);

  // Update status
  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!currentCheckId) return;
    try {
      const check = allEmployees.find((emp) => emp.maCheck === currentCheckId);
      const res = await fetch(`${API_BASE}/checkin/${currentCheckId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: modalStatus,
          email: modalEmployeeId || check?.email || ""
        })
      });
      if (res.ok) {
        alert("Cập nhật trạng thái thành công!");
        closeUpdateStatusModal();
        refreshData();
      } else {
        const data = await res.json();
        alert(`Lỗi: ${data.message || "Không thể cập nhật"}`);
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };

  // Edit all
  const handleEditAll = async (e) => {
    e.preventDefault();
    if (selectedCheckIds.length === 0) {
      alert("Chưa chọn bản ghi nào!");
      return;
    }
    if (!editAllStatus && !editAllEmployeeId) {
      alert("Chọn ít nhất 1 trường để cập nhật!");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/checkin/batch-edit`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maChecks: selectedCheckIds,
          status: editAllStatus || undefined,
          email: editAllEmployeeId || undefined
        })
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "Cập nhật thành công!");
      } else {
        const data = await res.json();
        alert(`Lỗi: ${data.message || "Không thể cập nhật"}`);
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
    closeEditAllModal();
    setSelectedCheckIds([]);
    refreshData();
  };

  // Xóa các hàm không còn dùng
  // const openBranchManagement = () => window.open("branch-management.html");
  // const openEmployeeManagement = () => window.open("employee-management.html");

  // Render
  return (
    <div className="layout-root home-page">
      <Sidebar user={currentUser} onLogout={handleLogout} />
      <div className="main-area">
        <div className="main-content-scroll">
          {/* Filter controls tích hợp vào body */}
          <div className="header-controls-row">
            <div className="filter-section">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="filter-group">
                <select
                  className="filter-select"
                  value={branchFilter}
                  onChange={(e) => {
                    setBranchFilter(e.target.value);
                    setDeviceFilter(""); // Reset device filter when branch changes
                  }}
                >
                  <option value="">All Branches</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                {branchFilter && (
                  <select
                    className="filter-select"
                    value={deviceFilter}
                    onChange={(e) => setDeviceFilter(e.target.value)}
                  >
                    <option value="">All Devices</option>
                    {devices
                      .filter(device => device.branchId === branchFilter)
                      .map((device) => (
                        <option key={device.id} value={device.id}>
                          {device.name}
                        </option>
                      ))}
                  </select>
                )}
              </div>
              <div className="filter-group">
                <label>Confidence (%)</label>
                <input
                  type="number"
                  placeholder="Min"
                  min="0"
                  max="100"
                  style={{ width: 60 }}
                  value={minProb}
                  onChange={(e) => setMinProb(e.target.value)}
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  min="0"
                  max="100"
                  style={{ width: 60 }}
                  value={maxProb}
                  onChange={(e) => setMaxProb(e.target.value)}
                />
              </div>
              <div className="filter-group">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-input"
                />
                <span>to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="date-input"
                />
              </div>
              <div className="filter-group">
                <select
                  className="filter-select"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="Checkin">Check In</option>
                  <option value="Checkout">Check Out</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Sort by:</label>
                <select className="filter-select" value={sortType} onChange={e => setSortType(e.target.value)}>
                  <option value="date-desc">Newest</option>
                  <option value="date-asc">Oldest</option>
                  <option value="name-asc">Name A-Z</option>
                  <option value="name-desc">Name Z-A</option>
                </select>
              </div>
            </div>
            <div className="controls-row">
              <div className="status-filter-group">
                <button
                  className={`status-tab${statusFilter === "all" ? " active" : ""}`}
                  onClick={() => setStatusFilter("all")}
                >
                  All
                </button>
                <button
                  className={`status-tab${statusFilter === "me" ? " active" : ""}`}
                  onClick={() => setStatusFilter("me")}
                >
                  Only Me
                </button>
                <button
                  className={`status-tab${statusFilter === "pending" ? " active" : ""}`}
                  onClick={() => setStatusFilter("pending")}
                >
                  Pending/Reject
                </button>
                <button
                  className={`status-tab${statusFilter === "fake" ? " active" : ""}`}
                  onClick={() => setStatusFilter("fake")}
                >
                  Fake
                </button>
              </div>
              <div className="action-buttons" id="actionButtons">
                <button className="btn" onClick={refreshData}>
                  🔄 Refresh
                </button>
                {currentUser?.permission === "admin" && (
                  <>
                    <button
                      className={`btn${selectMode ? " active-select" : ""}`}
                      onClick={handleSelectAll}
                    >
                      SELECT ALL
                    </button>
                    <button
                      className="btn"
                      id="editAllBtn"
                      style={{ display: selectMode && selectedCheckIds.length > 0 ? "inline-block" : "none" }}
                      onClick={openEditAllModal}
                    >
                      ✏️ Edit All
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
          {/* Employee Grid */}
          <div id="employee-grid" className="employee-grid">
            {pagedEmployees.length === 0 ? (
              <div className="no-data">Không có dữ liệu</div>
            ) : (
              pagedEmployees.map((employee) => (
                <div
                  key={employee.maCheck}
                  className={`employee-card status-${employee.status} ${
                    selectedCheckIds.includes(employee.maCheck) ? "selected" : ""
                  }`}
                  data-checkid={employee.maCheck}
                >
                  <div
                    className={`employee-image image-${employee.status}`}
                    style={{
                      cursor:
                        selectMode || currentUser?.permission === "admin"
                          ? "pointer"
                          : "",
                    }}
                    onClick={() =>
                      selectMode
                        ? toggleSelectCard(employee.maCheck)
                        : currentUser?.permission === "admin"
                        ? openUpdateStatusModal(employee.maCheck)
                        : undefined
                    }
                  >
                    {employee.img ? (
                      <img
                        src={employee.img.startsWith("http") ? employee.img : "http://localhost:8882/" + employee.img}
                        alt={employee.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      "👤"
                    )}
                  </div>
                  {selectMode && (
                      <input
                      type="checkbox"
                      className="select-checkbox"
                      style={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        zIndex: 2,
                        transform: "scale(1.3)",
                      }}
                      checked={selectedCheckIds.includes(employee.maCheck)}
                      onChange={() => toggleSelectCard(employee.maCheck)}
                    />
                  )}
                  <div className="employee-info">
                    <div className="employee-time">{formatVNDate(employee.time)}</div>
                    <div className="employee-confidence">{employee.confident * 100}%</div>
                    <div className="employee-name">{`${employee.firstName || ''} ${employee.lastName || ''}`}</div>
                    <div
                      className={`employee-type ${
                        employee.type === "Checkin" ? "type-checkin" : "type-checkout"
                      }`}
                    >
                      {employee.type === "Checkin" ? "Check In" : "Check Out"}
                    </div>
                    <div className={`employee-status status-${employee.status}`}>
                      {employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
                    </div>
                    {employee.branch && (
                      <div className="employee-branch">
                        <small>🏢 {employee.branch.name}</small>
                      </div>
                    )}
                    {employee.device && (
                      <div className="employee-device">
                        <small>📱 {employee.device.name}</small>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          {/* Thêm phân trang dưới grid */}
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
                // Hiển thị dấu ... nếu cách xa trang hiện tại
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
        </div>
        {/* Update Status Modal */}
        {showUpdateStatusModal && (
          <div className="modal" style={{ display: "block" }}>
            <div className="modal-content" style={{ maxWidth: 800, width: "95%", display: "flex", flexDirection: "row", alignItems: "flex-start", gap: 32 }}>
              {/* Ảnh bên trái, info bên phải */}
              {(() => {
                const check = allEmployees.find((emp) => emp.maCheck === currentCheckId);
                if (!check) return null;
                return (
                  <>
                    {/* Ảnh lớn hơn, căn giữa */}
                    {check.img && (
                      <div style={{ minWidth: 320, maxWidth: 400, width: 400, marginRight: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <img
                          src={check.img.startsWith("http") ? check.img : "http://localhost:8882/" + check.img}
                          alt={check.name}
                          style={{ width: "100%", maxWidth: 400, maxHeight: 500, borderRadius: 12, objectFit: "contain", boxShadow: "0 2px 16px rgba(0,0,0,0.12)" }}
                        />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div className="modal-header">
                        <h2 className="modal-title">Cập nhật trạng thái</h2>
                        <span className="close" onClick={closeUpdateStatusModal}>
                          &times;
                        </span>
                      </div>
                      <div id="checkInfo" className="check-info" style={{ display: "block", marginBottom: 16 }}>
                        <h4>Thông tin bản ghi</h4>
                        <p>
                          <strong>Nhân viên:</strong> {check.firstName} {check.lastName}
                        </p>
                        <p>
                          <strong>Thời gian:</strong> {check.time}
                        </p>
                        <p>
                          <strong>Loại:</strong> {check.type === "Checkin" ? "Check In" : "Check Out"}
                        </p>
                        <p>
                          <strong>Độ tin cậy:</strong> {check.confident}%
                        </p>
                        <p>
                          <strong>Trạng thái hiện tại:</strong> <span className={`status-${check.status}`}>{check.status.charAt(0).toUpperCase() + check.status.slice(1)}</span>
                        </p>
                      </div>
                      <form id="updateStatusForm" onSubmit={async (e) => {
                        e.preventDefault();
                        if (!currentCheckId) return;
                        try {
                          const check = allEmployees.find((emp) => emp.maCheck === currentCheckId);
                          const res = await fetch(`${API_BASE}/checkin/${currentCheckId}`, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              status: modalStatus,
                              email: modalEmployeeId || check?.email || ""
                            })
                          });
                          if (res.ok) {
                            alert("Cập nhật trạng thái thành công!");
                            closeUpdateStatusModal();
                            refreshData();
                          } else {
                            alert("Không thể cập nhật");
                          }
                        } catch {
                          alert("Lỗi kết nối đến server");
                        }
                      }}>
                        <div className="form-group">
                          <label htmlFor="statusSelect">Trạng thái *</label>
                          <select
                            id="statusSelect"
                            name="status"
                            required
                            value={modalStatus}
                            onChange={(e) => setModalStatus(e.target.value)}
                          >
                            <option value="approve">Approve</option>
                            <option value="pending">Pending</option>
                            <option value="reject">Reject</option>
                            <option value="fake">Fake</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="employeeSelect">Nhân viên (nếu AI nhận nhầm)</label>
                          <select
                            id="employeeSelect"
                            name="employee_id"
                            value={modalEmployeeId}
                            onChange={(e) => setModalEmployeeId(e.target.value)}
                          >
                            <option value="">Giữ nguyên nhân viên hiện tại</option>
                            {employees.map((emp) => (
                              <option key={emp.email} value={emp.email}>
                                {emp.name} ({emp.email})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="modal-actions">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={closeUpdateStatusModal}
                          >
                            Cancel
                          </button>
                          <button type="submit" className="btn btn-primary">
                            Cập nhật
                          </button>
                        </div>
                      </form>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
        {/* Edit All Modal */}
        {showEditAllModal && (
          <div className="modal" style={{ display: "block" }}>
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">Chỉnh sửa hàng loạt</h2>
                <span className="close" onClick={closeEditAllModal}>
                  &times;
                </span>
              </div>
              <form id="editAllForm" onSubmit={async (e) => {
                e.preventDefault();
                if (selectedCheckIds.length === 0) {
                  alert("Chưa chọn bản ghi nào!");
                  return;
                }
                // Lấy mặc định nếu chưa chọn
                let statusToSend = editAllStatus;
                let emailToSend = editAllEmployeeId;
                if (!statusToSend || !emailToSend) {
                  const firstCheck = allEmployees.find((emp) => emp.maCheck === selectedCheckIds[0]);
                  if (!statusToSend) statusToSend = firstCheck?.status || "";
                  if (!emailToSend) emailToSend = firstCheck?.email || "";
                }
                if (!statusToSend || !emailToSend) {
                  alert("Không đủ thông tin để cập nhật!");
                  return;
                }
                try {
                  const res = await fetch(`${API_BASE}/checkin/batch-edit`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      maChecks: selectedCheckIds,
                      status: statusToSend,
                      email: emailToSend
                    })
                  });
                  if (res.ok) {
                   
                    alert( "Cập nhật thành công!");
                  } else {
                 
                    alert("Không thể cập nhật!");
                  }
                } catch {
                  alert("Lỗi kết nối đến server");
                }
                closeEditAllModal();
                setSelectedCheckIds([]);
                refreshData();
              }}>
                <div className="form-group">
                  <label htmlFor="editAllStatusSelect">
                    Trạng thái (không chọn sẽ giữ nguyên)
                  </label>
                  <select
                    id="editAllStatusSelect"
                    name="status"
                    value={editAllStatus}
                    onChange={(e) => setEditAllStatus(e.target.value)}
                  >
                    <option value="">-- Không đổi --</option>
                    <option value="approve">Approve</option>
                    <option value="pending">Pending</option>
                    <option value="reject">Reject</option>
                    <option value="fake">Fake</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="editAllEmployeeSelect">
                    Nhân viên (không chọn sẽ giữ nguyên)
                  </label>
                  <select
                    id="editAllEmployeeSelect"
                    name="employee_id"
                    value={editAllEmployeeId}
                    onChange={(e) => setEditAllEmployeeId(e.target.value)}
                  >
                    <option value="">-- Không đổi --</option>
                    {employees.map((emp) => (
                      <option key={emp.email} value={emp.email}>
                        {emp.name} ({emp.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeEditAllModal}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Cập nhật tất cả
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Đóng modal khi click outside */}
        {(showUpdateStatusModal || showEditAllModal) && (
          <div
            style={{
              position: "fixed",
              zIndex: 999,
              left: 0,
              top: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0,0,0,0.01)",
            }}
            onClick={() => {
              if (showUpdateStatusModal) closeUpdateStatusModal();
              if (showEditAllModal) closeEditAllModal();
            }}
          />
        )}
      </div>
    </div>
  );
};

export default Home;