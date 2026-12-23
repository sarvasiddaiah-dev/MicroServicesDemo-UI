import React, { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import "../css/pdcmroPending.css";

const PdcmroPendingTickets = () => {
  const { user, getTicketsByStage, forwarderRespond, openDocument } = useAuth();
  const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}");

  const [tickets, setTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedTicketId, setExpandedTicketId] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadPdcmroPending = async () => {
    try {
      const res = await getTicketsByStage("PDCMRO_PENDING", currentUser.userId);
      setTickets(res?.data || []);
    } catch (err) {
      console.error("Failed to fetch PDCMRO pending tickets:", err);
    }
  };

  useEffect(() => {
    loadPdcmroPending();
  }, []);

  const handleSubmitReturn = async (e, ticketId) => {
    e.preventDefault();
    if (!remarks.trim()) return;

    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("TicketId", ticketId);
      fd.append("ForwarderUserId", currentUser.userId || "");
      fd.append("ForwarderRoleId", currentUser.roleId || "");
      fd.append("ForwarderRemarks", remarks.trim());
      if (pdfFile) {
        fd.append("Document", pdfFile);
      }

      const res = await forwarderRespond(fd);
      setFeedback({
        type: "success",
        text:
          res?.message ||
          `Ticket ${ticketId} returned to NIC HoD successfully.`,
      });

      setTickets((prev) =>
        prev.filter((t) => (t.ticketId || t.TicketId) !== ticketId),
      );
      setExpandedTicketId(null);
      setRemarks("");
      setPdfFile(null);
    } catch (err) {
      console.error("ForwarderRespond Error:", err);
      const validationErrors = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(" | ")
        : "";
      setFeedback({
        type: "error",
        text:
          validationErrors ||
          err.response?.data?.message ||
          err.response?.data?.title ||
          "Failed to return ticket to NIC HoD.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      (t.ticketId || t.TicketId || "").toLowerCase().includes(q) ||
      (t.applicationNumber || t.ApplicationNumber || "")
        .toLowerCase()
        .includes(q) ||
      (t.contactPersonName || t.ContactPersonName || "")
        .toLowerCase()
        .includes(q)
    );
  });

  return (
    <div className="pp-page-wrapper">
      <div className="pp-breadcrumb">
        <span>Dashboard</span> / Ticket Management / Pending Tickets
      </div>

      <h2 className="pp-page-title">Pending Tickets</h2>

      {feedback.text && (
        <div
          style={{
            padding: "11px 16px",
            borderRadius: "8px",
            marginBottom: "14px",
            fontWeight: 600,
            backgroundColor:
              feedback.type === "success" ? "#DCFCE7" : "#FAEBF2",
            color: feedback.type === "success" ? "#166534" : "#6C1340",
          }}
        >
          {feedback.text}
        </div>
      )}

      <div className="pp-card">
        <div className="pp-top-banner">
          <span className="pp-pending-pill">
            {filteredTickets.length} Pending
          </span>
          <input
            type="text"
            className="pp-search-box"
            placeholder="Search ticket, application, name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ overflowX: "auto" }}>
          {filteredTickets.length === 0 ? (
            <p style={{ padding: "20px", color: "#6C757D", margin: 0 }}>
              No pending non-technical tickets.
            </p>
          ) : (
            <table className="pp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>TICKET</th>
                  <th>APPLICATION NO.</th>
                  <th>RAISED BY</th>
                  <th>ISSUE</th>
                  <th>CONTACT PERSON</th>
                  <th style={{ textAlign: "right" }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((t, idx) => {
                  const ticketId = t.ticketId || t.TicketId;
                  const isExpanded = expandedTicketId === ticketId;

                  return (
                    <React.Fragment key={ticketId}>
                      <tr>
                        <td>{idx + 1}</td>
                        <td>
                          <span className="pp-ticket-tag">{ticketId}</span>
                          <div
                            style={{
                              fontSize: "11.5px",
                              color: "#6C757D",
                              marginTop: "4px",
                            }}
                          >
                            {t.timestamp
                              ? new Date(t.timestamp).toLocaleString("en-GB")
                              : ""}
                          </div>
                        </td>
                        <td>
                          {t.applicationNumber || t.ApplicationNumber || "-"}
                        </td>
                        <td>
                          <strong>{t.userId || t.UserId}</strong>
                          <div style={{ fontSize: "11.5px", color: "#6C757D" }}>
                            {t.roleId || t.RoleId || "JC"}
                          </div>
                        </td>
                        <td style={{ maxWidth: "230px" }}>
                          {t.issue || t.Issue || "-"}
                        </td>
                        <td>
                          <strong>
                            {t.contactPersonName || t.ContactPersonName}
                          </strong>
                          <div style={{ fontSize: "11.5px", color: "#6C757D" }}>
                            {t.contactPersonDesignation ||
                              t.ContactPersonDesignation}
                          </div>
                          <div style={{ fontSize: "11.5px", color: "#A32966" }}>
                            {t.contactPersonMobile || t.ContactPersonMobile}
                          </div>
                        </td>
                        <td
                          style={{ textAlign: "right", whiteSpace: "nowrap" }}
                        >
                          <div style={{ display: "inline-flex", gap: "8px" }}>
                            <button
                              type="button"
                              className="pp-view-doc-btn"
                              onClick={() =>
                                openDocument(
                                  t.issueDocFilePath || t.IssueDocFilePath,
                                )
                              }
                            >
                              <i className="fa-regular fa-file-lines"></i> View
                              Doc
                            </button>
                            <button
                              type="button"
                              className="pp-return-btn"
                              onClick={() => {
                                setExpandedTicketId(
                                  isExpanded ? null : ticketId,
                                );
                                setRemarks("");
                                setPdfFile(null);
                              }}
                            >
                              <i className="fa-solid fa-reply"></i> Return to
                              NIC HoD
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td
                            colSpan={7}
                            style={{
                              backgroundColor: "#FDF8FA",
                              padding: "12px 16px",
                            }}
                          >
                            <form
                              onSubmit={(e) => handleSubmitReturn(e, ticketId)}
                              className="pp-drawer-panel"
                            >
                              <div className="pp-drawer-title">
                                <i className="fa-solid fa-share"></i>
                                <span>Forwarded by NIC HoD</span>
                              </div>

                              <div className="pp-hod-remarks-box">
                                <strong>NIC HoD remarks:</strong>{" "}
                                {t.separationRemarks ||
                                  t.SeparationRemarks ||
                                  "N/A"}
                                <div
                                  style={{
                                    fontSize: "11.5px",
                                    color: "#6C757D",
                                    marginTop: "4px",
                                  }}
                                >
                                  {t.separationDateTime
                                    ? new Date(
                                        t.separationDateTime,
                                      ).toLocaleString("en-GB")
                                    : ""}
                                </div>
                              </div>

                              <label
                                style={{ fontWeight: 700, fontSize: "13px" }}
                              >
                                Remarks{" "}
                                <span style={{ color: "#D92D20" }}>*</span>
                              </label>
                              <textarea
                                rows="3"
                                className="pp-textarea"
                                placeholder="Enter remarks to return to NIC HoD..."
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
                                Document (PDF, optional, max 5 MB)
                              </label>
                              <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) =>
                                  setPdfFile(e.target.files?.[0] || null)
                                }
                              />

                              <div className="pp-submit-row">
                                <button
                                  type="submit"
                                  className="pp-submit-btn"
                                  disabled={submitting}
                                >
                                  <i className="fa-solid fa-paper-plane"></i>
                                  {submitting ? "Submitting..." : "Submit"}
                                </button>
                              </div>
                            </form>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdcmroPendingTickets;
