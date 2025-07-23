import React from "react";
import "../styles/Header.css";

const Header = ({
  searchTerm,
  setSearchTerm,
  minProb,
  setMinProb,
  maxProb,
  setMaxProb,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  typeFilter,
  setTypeFilter,
  branchFilter,
  setBranchFilter,
  deviceFilter,
  setDeviceFilter,
  branches,
  devices,
  statusFilter,
  setStatusFilter,
  children
}) => {
  return (
    <div className="header-bar">
      <div className="header-controls-row">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Độ tương đồng(%)</label>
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
          />
          <span>—</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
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
        {branches && (
          <div className="filter-group">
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
          </div>
        )}
        {devices && (
          <div className="filter-group">
            <select
              className="filter-select"
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
            >
              <option value="">All Devices</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} {device.branchName ? `- ${device.branchName}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}
        {/* Filter status group */}
        <div className="filter-group status-filter-group">
          <button className={`status-tab${statusFilter === "all" ? " active" : ""}`} onClick={() => setStatusFilter("all")}>SHOW ALL</button>
          <button className={`status-tab${statusFilter === "me" ? " active" : ""}`} onClick={() => setStatusFilter("me")}>ONLY ME</button>
          <button className={`status-tab${statusFilter === "pending" ? " active" : ""}`} onClick={() => setStatusFilter("pending")}>PENDING/REJECT</button>
          <button className={`status-tab${statusFilter === "fake" ? " active" : ""}`} onClick={() => setStatusFilter("fake")}>FAKE</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Header; 