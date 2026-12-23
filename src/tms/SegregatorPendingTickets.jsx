import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import "../css/segregatorPending.css";

const SegregatorPendingTickets = () => {
  const { user, getTicketsByStage, resolveTicket, openDocument } = useAuth();
  const navigate = useNavigate();
  const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}");

  const [techTickets, setTechTickets] = useState([]);
  const [nonTechTickets, setNonTechTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTicket, setActiveTicket] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadAllPending = async () => {
    try {
      const [techRes, nonTechRes] = await Promise.all([
        getTicketsByStage("PENDING_TECH", currentUser.userId),
        getTicketsByStage("PENDING_NONTECH", currentUser.userId),
      ]);
      setTechTickets(techRes?.data || []);
      setNonTechTickets(nonTechRes?.data || []);
    } catch (err) {
      console.error("Failed to load pending tickets:", err);
    }
  };

  useEffect(() => {
    loadAllPending();
  }, []);

  const filterList = (list) => {
    if (!searchTerm.trim()) return list;
    const q = searchTerm.toLowerCase();
    return list.filter(
      (t) =>
        (t.ticketId || t.TicketId || "").toLowerCase().includes(q) ||
        (t.applicationNumber || t.ApplicationNumber || "")
          .toLowerCase()
          .includes(q) ||
        (t.contactPersonName || t.ContactPersonName || "")
          .toLowerCase()
          .includes(q),
    );
  };

  const handleConfirmResolve = async (e) => {
    e.preventDefault();
    if (!activeTicket || !remarks.trim()) return;

    const ticketId = activeTicket.ticketId || activeTicket.TicketId;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const fd = new FormData();
      fd.append("TicketId", ticketId);
      fd.append("ResolvedBy", currentUser.userId || "");
      fd.append("Remarks", remarks.trim());
      fd.append(
        "VillageCode",
        activeTicket.villageCode || activeTicket.VillageCode || "",
      );
      fd.append("LpmNo", activeTicket.lpmNo || activeTicket.LpmNo || "");
      if (pdfFile) {
        fd.append("ResolvedDocument", pdfFile);
      }

      const res = await resolveTicket(fd);

      // Update local state, close modal & navigate to Resolved Tickets page
      setTechTickets((prev) =>
        prev.filter((t) => (t.ticketId || t.TicketId) !== ticketId),
      );
      setNonTechTickets((prev) =>
        prev.filter((t) => (t.ticketId || t.TicketId) !== ticketId),
      );
      setActiveTicket(null);
      setRemarks("");
      setPdfFile(null);

      alert(res?.message || `Ticket ${ticketId} Resolved Successfully!`);
      navigate("/segregator/resolved-tickets");
    } catch (err) {
      console.error("ResolveTicket Error:", err);
      const validationErrors = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(" | ")
        : "";
      setFeedback({
        type: "error",
        text:
          validationErrors ||
          err.response?.data?.message ||
          err.response?.data?.title ||
          "Failed to resolve ticket.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderTicketSection = (
    title,
    iconClass,
    tickets,
    isNonTech = false,
  ) => {
    const filtered = filterList(tickets);

    return (
      <div className="sp-section-card">
        <div className="sp-section-header">
          <div className="sp-section-title">
            <i className={`fa-solid ${iconClass}`}></i>
            <span>{title}</span>
          </div>
          <span className="sp-count-badge">{filtered.length}</span>
        </div>

        <div className="sp-table-wrap">
          {filtered.length === 0 ? (
            <p style={{ padding: "18px 20px", color: "#6C757D", margin: 0 }}>
              No records found.
            </p>
          ) : (
            <table className="sp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>TICKET ID</th>
                  <th>RAISED BY</th>
                  <th>APPLICATION NO.</th>
                  <th>ISSUE</th>
                  <th>CONTACT PERSON</th>
                  <th>STATUS</th>
                  <th>DOCUMENT</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, idx) => {
                  const ticketId = t.ticketId || t.TicketId;
                  const status = t.status || t.Status || "In Progress";
                  const isLocked =
                    isNonTech && status.toLowerCase() === "pending at pdcmro";

                  return (
                    <tr key={ticketId}>
                      <td>{idx + 1}</td>
                      <td>
                        <span className="sp-ticket-pill">{ticketId}</span>
                      </td>
                      <td>
                        <strong>{t.userId || t.UserId}</strong>
                        <span className="sp-role-tag">
                          {t.roleId || t.RoleId || "JC"}
                        </span>
                        <div className="sp-sub-muted">
                          {t.timestamp
                            ? new Date(t.timestamp).toLocaleString("en-GB")
                            : ""}
                        </div>
                      </td>
                      <td>
                        {t.applicationNumber || t.ApplicationNumber || "-"}
                      </td>
                      <td style={{ maxWidth: "220px" }}>
                        {t.issue || t.Issue || "-"}
                      </td>
                      <td>
                        <strong>
                          {t.contactPersonName || t.ContactPersonName}
                        </strong>
                        <div className="sp-sub-muted">
                          {t.contactPersonDesignation ||
                            t.ContactPersonDesignation}
                        </div>
                        <div
                          className="sp-sub-muted"
                          style={{ color: "#A32966" }}
                        >
                          {t.contactPersonMobile || t.ContactPersonMobile}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`sp-status-pill ${isLocked ? "waiting" : "ready"}`}
                        >
                          • {status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="sp-view-btn"
                          onClick={() =>
                            openDocument(
                              t.issueDocFilePath || t.IssueDocFilePath,
                            )
                          }
                        >
                          <i className="fa-regular fa-file-lines"></i> View
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="sp-resolve-btn"
                          disabled={isLocked}
                          title={
                            isLocked
                              ? "Waiting for PDCMRO response"
                              : "View & Solve Ticket"
                          }
                          onClick={() => {
                            setActiveTicket(t);
                            setRemarks("");
                            setPdfFile(null);
                          }}
                        >
                          <i
                            className={`fa-solid ${isLocked ? "fa-lock" : "fa-circle-check"}`}
                          ></i>
                          Resolve
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="sp-page-wrapper">
      <div className="sp-breadcrumb">
        <span>Dashboard</span> / Ticket Management / Resolve Ticket
      </div>

      <div className="sp-header-row">
        <h2 className="sp-page-title">Resolve Ticket</h2>
        <input
          type="text"
          className="sp-search-input"
          placeholder="Search ticket, name, application no..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {feedback.text && (
        <div
          style={{
            padding: "11px 16px",
            borderRadius: "8px",
            marginBottom: "16px",
            fontWeight: 600,
            backgroundColor:
              feedback.type === "success" ? "#DCFCE7" : "#FAEBF2",
            color: feedback.type === "success" ? "#166534" : "#6C1340",
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* 1. Technical Tickets Section */}
      {renderTicketSection("Technical Tickets", "fa-gear", techTickets, false)}

      {/* 2. Non-Technical Tickets Section */}
      {renderTicketSection(
        "Non-Technical Tickets",
        "fa-share-nodes",
        nonTechTickets,
        true,
      )}

      {/* Solved View Details & Confirm Modal */}
      {activeTicket && (
        <div className="sp-modal-overlay">
          <div className="sp-modal-card">
            <div className="sp-modal-head">
              <h4>
                Ticket Details & Resolution —{" "}
                {activeTicket.ticketId || activeTicket.TicketId}
              </h4>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#fff",
                  fontSize: "18px",
                  cursor: "pointer",
                }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleConfirmResolve} className="sp-modal-body">
              <div className="sp-info-grid">
                <div>
                  <strong>Application No:</strong>{" "}
                  {activeTicket.applicationNumber ||
                    activeTicket.ApplicationNumber}
                </div>
                <div>
                  <strong>Village / LPM:</strong>{" "}
                  {activeTicket.villageCode || activeTicket.VillageCode} /{" "}
                  {activeTicket.lpmNo || activeTicket.LpmNo}
                </div>
                <div>
                  <strong>Issue:</strong>{" "}
                  {activeTicket.issue || activeTicket.Issue}
                </div>
                {(activeTicket.separationRemarks ||
                  activeTicket.SeparationRemarks) && (
                  <div>
                    <strong>HoD Segregation Remarks:</strong>{" "}
                    {activeTicket.separationRemarks ||
                      activeTicket.SeparationRemarks}
                  </div>
                )}
                {(activeTicket.forwarderRemarks ||
                  activeTicket.ForwarderRemarks) && (
                  <div style={{ color: "#6C1340", marginTop: "4px" }}>
                    <strong>PDCMRO / DIG Response Remarks:</strong>{" "}
                    {activeTicket.forwarderRemarks ||
                      activeTicket.ForwarderRemarks}
                  </div>
                )}
                {(activeTicket.forwarderDocFilePath ||
                  activeTicket.ForwarderDocFilePath) && (
                  <div style={{ marginTop: "8px" }}>
                    <button
                      type="button"
                      className="sp-view-btn"
                      onClick={() =>
                        openDocument(
                          activeTicket.forwarderDocFilePath ||
                            activeTicket.ForwarderDocFilePath,
                        )
                      }
                    >
                      <i className="fa-regular fa-file-pdf"></i> View PDCMRO /
                      DIG Document
                    </button>
                  </div>
                )}
              </div>

              <label style={{ fontWeight: 700, fontSize: "13px" }}>
                Resolution Remarks <span style={{ color: "#D92D20" }}>*</span>
              </label>
              <textarea
                rows="3"
                className="sp-textarea"
                placeholder="Enter resolution details to mark this ticket as Solved..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required
              />

              <label
                style={{
                  fontWeight: 700,
                  fontSize: "13px",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Resolution Document (Optional PDF)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />

              <div className="sp-modal-actions">
                <button
                  type="button"
                  className="sp-btn-cancel"
                  onClick={() => setActiveTicket(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="sp-btn-confirm"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Solved"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SegregatorPendingTickets;
