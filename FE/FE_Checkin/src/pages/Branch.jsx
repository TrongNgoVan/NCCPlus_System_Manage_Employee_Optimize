import React, { useEffect, useState } from "react";
import "../styles/Branch.css";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8080/api";

const Branch = () => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState("branches");
  const [branches, setBranches] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [branchForm, setBranchForm] = useState({ name: "", address: "" });
  const [branchFormError, setBranchFormError] = useState({ name: "", address: "" });
  const [deviceForm, setDeviceForm] = useState({ name: "", branchId: "", type: "" });
  const [deviceFormError, setDeviceFormError] = useState({ name: "", branchId: "", type: "" });
  const [editingBranchId, setEditingBranchId] = useState(null);
  const [editingDeviceId, setEditingDeviceId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [filteredDevices, setFilteredDevices] = useState([]);

  // Check admin session
  useEffect(() => {
    const userStr = sessionStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    let user;
    try {
      user = JSON.parse(userStr);
    } catch (e) {
      navigate("/login");
      return;
    }
    if (!user || user.permission !== "admin") {
      navigate("/login");
      return;
    }
  }, [navigate]);

  // Fetch branches & devices
  useEffect(() => {
    fetchBranches();
    fetchDevices();
  }, []);

  const fetchBranches = async () => {
    setLoadingBranches(true);
    try {
      const res = await fetch(`${API_BASE}/branch`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setBranches(data);
      } else {
        setBranches([]);
      }
    } catch {
      setBranches([]);
    }
    setLoadingBranches(false);
  };

  const fetchDevices = async () => {
    setLoadingDevices(true);
    try {
      const res = await fetch(`${API_BASE}/device`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setDevices(data);
      } else {
        setDevices([]);
      }
    } catch {
      setDevices([]);
    }
    setLoadingDevices(false);
  };

  // Branch Modal
  const openAddBranchModal = () => {
    setEditingBranchId(null);
    setBranchForm({ name: "", address: "" });
    setBranchFormError({ name: "", address: "" });
    setShowBranchModal(true);
  };

  const openEditBranchModal = (branch) => {
    setEditingBranchId(branch.id);
    setBranchForm({ name: branch.name, address: branch.address });
    setBranchFormError({ name: "", address: "" });
    setShowBranchModal(true);
  };

  const closeBranchModal = () => {
    setShowBranchModal(false);
    setEditingBranchId(null);
    setBranchFormError({ name: "", address: "" });
  };

  // Device Modal
  const openAddDeviceModal = () => {
    setEditingDeviceId(null);
    setDeviceForm({ name: "", branchId: "", type: "" });
    setDeviceFormError({ name: "", branchId: "", type: "" });
    setShowDeviceModal(true);
  };

  const openEditDeviceModal = (device) => {
    setEditingDeviceId(device.id);
    setDeviceForm({
      name: device.name,
      branchId: device.branchId || device.branch?.id || "",
      type: device.type || ""
    });
    setDeviceFormError({ name: "", branchId: "", type: "" });
    setShowDeviceModal(true);
  };

  const closeDeviceModal = () => {
    setShowDeviceModal(false);
    setEditingDeviceId(null);
    setDeviceFormError({ name: "", branchId: "", type: "" });
  };

  // Handle form submissions
  const handleBranchSubmit = async (e) => {
    e.preventDefault();
    let error = { name: "", address: "" };
    let hasError = false;

    if (!branchForm.name) {
      error.name = "Tên chi nhánh không được để trống";
      hasError = true;
    }
    if (!branchForm.address) {
      error.address = "Địa chỉ không được để trống";
      hasError = true;
    }

    setBranchFormError(error);
    if (hasError) return;

    try {
      const url = editingBranchId
        ? `${API_BASE}/branch/${editingBranchId}`
        : `${API_BASE}/branch`;
      const method = editingBranchId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(branchForm),
      });

      if (res.ok) {
        closeBranchModal();
        fetchBranches();
      } else {
        alert("Lỗi khi lưu chi nhánh");
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };

  const handleDeviceSubmit = async (e) => {
    e.preventDefault();
    let error = { name: "", branchId: "", type: "" };
    let hasError = false;

    if (!deviceForm.name) {
      error.name = "Tên thiết bị không được để trống";
      hasError = true;
    }
    if (!deviceForm.branchId) {
      error.branchId = "Vui lòng chọn chi nhánh";
      hasError = true;
    }
    if (!deviceForm.type) {
      error.type = "Vui lòng chọn loại thiết bị";
      hasError = true;
    }

    setDeviceFormError(error);
    if (hasError) return;

    try {
      const url = editingDeviceId
        ? `${API_BASE}/device/${editingDeviceId}`
        : `${API_BASE}/device`;
      const method = editingDeviceId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deviceForm),
      });

      if (res.ok) {
        closeDeviceModal();
        fetchDevices();
      } else {
        alert("Lỗi khi lưu thiết bị");
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };

  // Delete handlers
  const handleDeleteBranch = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa chi nhánh này?")) return;
    try {
      const res = await fetch(`${API_BASE}/branch/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchBranches();
      } else {
        alert("Lỗi khi xóa chi nhánh");
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };

  const handleDeleteDevice = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa thiết bị này?")) return;
    try {
      const res = await fetch(`${API_BASE}/device/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchDevices();
      } else {
        alert("Lỗi khi xóa thiết bị");
      }
    } catch {
      alert("Lỗi kết nối đến server");
    }
  };

  // Add filter effect for devices
  useEffect(() => {
    let filtered = [...devices];
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(device => 
        device.name.toLowerCase().includes(searchLower) ||
        (branches.find(b => b.id === device.branchId)?.name || '').toLowerCase().includes(searchLower)
      );
    }
    if (branchFilter) {
      filtered = filtered.filter(device => device.branchId === branchFilter);
    }
    setFilteredDevices(filtered);
  }, [devices, searchTerm, branchFilter, branches]);

  // Add refresh function
  const handleRefresh = () => {
    fetchBranches();
    fetchDevices();
  };

  return (
    <div className="layout-root branch-page">
      <Sidebar user={JSON.parse(sessionStorage.getItem("user"))} onLogout={() => {
        sessionStorage.removeItem("user");
        navigate("/login");
      }} />
      <div className="main-area">
        <div className="main-content-scroll">
          <div className="branch-header">
            <div className="left-section">
              <div className="tab-buttons">
                <button
                  className={`tab-button ${currentTab === "branches" ? "active" : ""}`}
                  onClick={() => setCurrentTab("branches")}
                >
                  Branches
                </button>
                <button
                  className={`tab-button ${currentTab === "devices" ? "active" : ""}`}
                  onClick={() => setCurrentTab("devices")}
                >
                  Devices
                </button>
              </div>
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {currentTab === "devices" && (
                <select
                  className="filter-select"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                >
                  <option value="">All Branches</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="right-section">
              <button className="btn btn-refresh" onClick={handleRefresh}>
                🔄 Refresh
              </button>
              <button
                className="btn btn-primary"
                onClick={currentTab === "branches" ? openAddBranchModal : openAddDeviceModal}
              >
                + Add {currentTab === "branches" ? "Branch" : "Device"}
              </button>
            </div>
          </div>

          {/* Branches Table */}
          {currentTab === "branches" && (
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên chi nhánh</th>
                    <th>Địa chỉ</th>
                    <th>Số lượng thiết bị</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="no-data">
                        {loadingBranches ? "Đang tải..." : "Không có chi nhánh nào"}
                      </td>
                    </tr>
                  ) : (
                    branches
                      .filter(branch => 
                        !searchTerm || 
                        branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        branch.address.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      .map((branch, index) => (
                        <tr key={branch.id}>
                          <td>{index + 1}</td>
                          <td>{branch.name}</td>
                          <td>{branch.address}</td>
                          <td>{devices.filter(d => d.branchId === branch.id).length}</td>
                          <td>
                            <div className="action-buttons">
                              <button className="btn btn-edit" onClick={() => openEditBranchModal(branch)}>
                                Sửa
                              </button>
                              <button className="btn btn-delete" onClick={() => handleDeleteBranch(branch.id)}>
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Devices Table */}
          {currentTab === "devices" && (
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên thiết bị</th>
                    <th>Chi nhánh</th>
                    <th>Loại thiết bị</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="no-data">
                        {loadingDevices ? "Đang tải..." : "Không có thiết bị nào"}
                      </td>
                    </tr>
                  ) : (
                    filteredDevices.map((device, index) => (
                      <tr key={device.id}>
                        <td>{index + 1}</td>
                        <td>{device.name}</td>
                        <td>
                          {branches.find(b => b.id === device.branchId)?.name || device.branchId}
                        </td>
                        <td>{device.type}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn btn-edit" onClick={() => openEditDeviceModal(device)}>
                              Sửa
                            </button>
                            <button className="btn btn-delete" onClick={() => handleDeleteDevice(device.id)}>
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Branch Modal */}
          {showBranchModal && (
            <div className="modal">
              <div className="modal-content">
                <div className="modal-header">
                  <h2 className="modal-title">
                    {editingBranchId ? "Sửa chi nhánh" : "Thêm chi nhánh"}
                  </h2>
                  <span className="close" onClick={closeBranchModal}>&times;</span>
                </div>
                <form onSubmit={handleBranchSubmit}>
                  <div className="form-group">
                    <label htmlFor="branchName">Tên chi nhánh *</label>
                    <input
                      type="text"
                      id="branchName"
                      name="name"
                      value={branchForm.name}
                      onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                      required
                    />
                    <div className="error-message">{branchFormError.name}</div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="branchAddress">Địa chỉ *</label>
                    <input
                      type="text"
                      id="branchAddress"
                      name="address"
                      value={branchForm.address}
                      onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                      required
                    />
                    <div className="error-message">{branchFormError.address}</div>
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={closeBranchModal}>
                      Hủy
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingBranchId ? "Cập nhật" : "Thêm"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Device Modal */}
          {showDeviceModal && (
            <div className="modal">
              <div className="modal-content">
                <div className="modal-header">
                  <h2 className="modal-title">
                    {editingDeviceId ? "Sửa thiết bị" : "Thêm thiết bị"}
                  </h2>
                  <span className="close" onClick={closeDeviceModal}>&times;</span>
                </div>
                <form onSubmit={handleDeviceSubmit}>
                  <div className="form-group">
                    <label htmlFor="deviceName">Tên thiết bị *</label>
                    <input
                      type="text"
                      id="deviceName"
                      name="name"
                      value={deviceForm.name}
                      onChange={(e) => setDeviceForm({ ...deviceForm, name: e.target.value })}
                      required
                    />
                    <div className="error-message">{deviceFormError.name}</div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="deviceBranch">Chi nhánh *</label>
                    <select
                      id="deviceBranch"
                      name="branchId"
                      value={deviceForm.branchId}
                      onChange={(e) => setDeviceForm({ ...deviceForm, branchId: e.target.value })}
                      required
                    >
                      <option value="">Chọn chi nhánh</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                    <div className="error-message">{deviceFormError.branchId}</div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="deviceType">Loại thiết bị *</label>
                    <select
                      id="deviceType"
                      name="type"
                      value={deviceForm.type}
                      onChange={(e) => setDeviceForm({ ...deviceForm, type: e.target.value })}
                      required
                    >
                      <option value="">Chọn loại thiết bị</option>
                      <option value="Camera">Camera</option>
                      <option value="Scanner">Scanner</option>
                      <option value="Other">Khác</option>
                    </select>
                    <div className="error-message">{deviceFormError.type}</div>
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={closeDeviceModal}>
                      Hủy
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingDeviceId ? "Cập nhật" : "Thêm"}
                    </button>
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

export default Branch; 