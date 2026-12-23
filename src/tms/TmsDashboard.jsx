import React, { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import "../css/tmsPortal.css";

const TmsDashboard = () => {
  const { user, getDashboardStats } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0 });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);

  const loadDashboard = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await getDashboardStats({
        roleId: user.roleId,
        userId: user.userId,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      });
      const d = res?.data || {};
      setStats({
        total: d.totalTickets ?? d.TotalTickets ?? d.total ?? 0,
        pending: d.pendingTickets ?? d.PendingTickets ?? d.pending ?? 0,
        resolved: d.resolvedTickets ?? d.ResolvedTickets ?? d.resolved ?? 0,
      });
    } catch (err) {
      console.error("Dashboard load failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [user]);

  return (
    <div>
      <h2 className="tms-page-title">My Dashboard ({user?.roleId})</h2>

      {/* Date Range Filter */}
      <div
        className="tms-card-box"
        style={{
          marginBottom: "20px",
          display: "flex",
          gap: "14px",
          alignItems: "flex-end",
          flexWrap: "wrap",
        }}
      >
        <div>
          <label style={labelStyle}>From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            style={inputStyle}
          />
        </div>
        <button type="button" onClick={loadDashboard} style={primaryBtnStyle}>
          {loading ? "Loading..." : "Filter Stats"}
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "18px",
        }}
      >
        <div
          className="tms-card-box"
          style={{ borderLeft: "4px solid #6C1340" }}
        >
          <div style={{ color: "#6C757D", fontSize: "13px", fontWeight: 600 }}>
            Total Tickets
          </div>
          <div
            style={{
              color: "#6C1340",
              fontSize: "28px",
              fontWeight: 700,
              marginTop: "6px",
            }}
          >
            {stats.total}
          </div>
        </div>

        <div
          className="tms-card-box"
          style={{ borderLeft: "4px solid #d97706" }}
        >
          <div style={{ color: "#6C757D", fontSize: "13px", fontWeight: 600 }}>
            Pending Tickets
          </div>
          <div
            style={{
              color: "#d97706",
              fontSize: "28px",
              fontWeight: 700,
              marginTop: "6px",
            }}
          >
            {stats.pending}
          </div>
        </div>

        <div
          className="tms-card-box"
          style={{ borderLeft: "4px solid #15803d" }}
        >
          <div style={{ color: "#6C757D", fontSize: "13px", fontWeight: 600 }}>
            Resolved Tickets
          </div>
          <div
            style={{
              color: "#15803d",
              fontSize: "28px",
              fontWeight: 700,
              marginTop: "6px",
            }}
          >
            {stats.resolved}
          </div>
        </div>
      </div>
    </div>
  );
};

const labelStyle = {
  display: "block",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "#6C1340",
  marginBottom: "4px",
};
const inputStyle = {
  height: "38px",
  padding: "6px 10px",
  border: "1px solid #ccc",
  borderRadius: "8px",
  fontSize: "13.5px",
};
const primaryBtnStyle = {
  height: "38px",
  backgroundColor: "#6C1340",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  padding: "0 18px",
  fontWeight: 600,
  cursor: "pointer",
};

export default TmsDashboard;
