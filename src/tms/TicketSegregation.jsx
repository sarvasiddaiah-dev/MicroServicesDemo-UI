import React, { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import "../css/ticketSegregation.css";

const API_HOST = "https://localhost:7000";

const TicketSegregation = () => {
  const { user, getTicketsByStage, segregateTicket } = useAuth();
  const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}");

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedTicketId, setExpandedTicketId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("Technical");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [popup, setPopup] = useState({
    isOpen: false,
    type: "", // "success" | "error"
    title: "",
    text: "",
  });

  const showPopup = (type, title, text) => {
    setPopup({ isOpen: true, type, title, text });
  };

  const closePopup = () => {
    setPopup((prev) => ({ ...prev, isOpen: false }));
  };

  const fetchUnsegregated = async () => {
    if (!currentUser?.userId) return;
    setLoading(true);
    try {
      const res = await getTicketsByStage("UNSEGREGATED", currentUser.userId);
      setTickets(res?.data || []);
    } catch (err) {
      console.error("Failed to fetch unsegregated tickets:", err);
      showPopup(
        "error",
        "Load Failed",
        err.response?.data?.message || "Failed to fetch unsegregated tickets.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnsegregated();
  }, [currentUser?.userId]);

  const handleToggleCategories = (ticketId) => {
    if (expandedTicketId === ticketId) {
      setExpandedTicketId(null);
    } else {
      setExpandedTicketId(ticketId);
      setSelectedCategory("Technical");
      setRemarks("");
    }
  };

  const handleSegregateSubmit = async (ticketId, category) => {
    if (!remarks.trim()) {
      showPopup(
        "error",
        "Remarks Required",
        "Please enter segregation remarks before proceeding.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        TicketId: ticketId,
        SeparationCategory: category,
        SeparationRemarks: remarks.trim(),
        SeperatedBy: currentUser.userId || "",
      };

      const res = await segregateTicket(payload);
      showPopup(
        "success",
        "Ticket Segregated",
        res?.message || `Ticket ${ticketId} segregated as ${category}.`,
      );

      setTickets((prev) =>
        prev.filter((t) => (t.ticketId || t.TicketId) !== ticketId),
      );
      setExpandedTicketId(null);
      setRemarks("");
    } catch (err) {
      showPopup(
        "error",
        "Action Failed",
        err.response?.data?.message || "Failed to segregate ticket.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDoc = (docPath) => {
    if (!docPath) {
      showPopup(
        "error",
        "No Document",
        "No supporting document is attached for this ticket.",
      );
      return;
    }
    const cleanPath = docPath.replace(/\\/g, "/");
    const url = cleanPath.startsWith("http")
      ? cleanPath
      : `${API_HOST}/${cleanPath.replace(/^\/+/, "")}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="ts-page-wrapper">
      {/* Breadcrumb */}
      <div className="ts-breadcrumb">
        <span className="ts-breadcrumb-link">Dashboard</span> / Ticket
        Management /{" "}
        <span className="ts-breadcrumb-current">Ticket Segregation</span>
      </div>

      {/* Page Title */}
      <h2 className="ts-page-title">Ticket Segregation</h2>

      {/* Main White Card */}
      <div className="ts-card">
        {/* Top Ticket Count Pill Badge */}
        <div className="ts-count-bar">
          <span className="ts-count-pill">
            <i className="fa-solid fa-ticket"></i>
            {tickets.length} Tickets
          </span>
        </div>

        {loading ? (
          <p className="ts-empty-text">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <p className="ts-empty-text">
            No unsegregated tickets available in your queue.
          </p>
        ) : (
          <div className="ts-table-responsive">
            <table className="ts-table">
              <thead>
                <tr>
                  <th>S.NO</th>
                  <th>TICKET ID</th>
                  <th>DATE &amp; TIME</th>
                  <th>APPLICATION NO.</th>
                  <th>RAISED BY</th>
                  <th>ISSUE DESCRIPTION</th>
                  <th>DOCUMENT</th>
                  <th>CONTACT PERSON</th>
                  <th className="ts-center">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t, index) => {
                  const ticketId = t.ticketId || t.TicketId;
                  const isExpanded = expandedTicketId === ticketId;
                  const timestamp = t.timestamp || t.Timestamp || "";

                  return (
                    <React.Fragment key={ticketId}>
                      {/* Main Ticket Row */}
                      <tr className={isExpanded ? "ts-row-no-border" : ""}>
                        <td>
                          <span className="ts-sno-circle">{index + 1}</span>
                        </td>

                        <td>
                          <span className="ts-ticket-badge">{ticketId}</span>
                        </td>

                        <td className="ts-nowrap">
                          {timestamp
                            ? new Date(timestamp).toLocaleString("en-GB")
                            : "-"}
                        </td>

                        <td className="ts-app-no">
                          {t.applicationNumber || t.ApplicationNumber || "-"}
                        </td>

                        <td>
                          <div className="ts-primary-text">
                            {t.userId || t.UserId || "-"}
                          </div>
                          <div className="ts-sub-text">
                            {t.roleId || t.RoleId || "-"}
                          </div>
                        </td>

                        <td className="ts-desc-cell">
                          {t.issue || t.Issue || "-"}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="ts-view-doc-btn"
                            onClick={() =>
                              handleViewDoc(
                                t.issueDocFilePath || t.IssueDocFilePath,
                              )
                            }
                          >
                            <i className="fa-regular fa-file-lines"></i>
                            View Doc
                          </button>
                        </td>

                        <td>
                          <div className="ts-primary-text">
                            {t.contactPersonName || t.ContactPersonName || "-"}
                          </div>
                          <div className="ts-sub-text">
                            {t.contactPersonDesignation ||
                              t.ContactPersonDesignation ||
                              ""}
                          </div>
                          <div className="ts-phone-text">
                            <i className="fa-solid fa-phone"></i>
                            {t.contactPersonMobile ||
                              t.ContactPersonMobile ||
                              ""}
                          </div>
                        </td>

                        <td className="ts-center">
                          <button
                            type="button"
                            className="ts-categories-btn"
                            onClick={() => handleToggleCategories(ticketId)}
                          >
                            <span>Categories</span>
                            <i
                              className={`fa-solid ${
                                isExpanded ? "fa-chevron-up" : "fa-chevron-down"
                              }`}
                            ></i>
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Segregation Drawer Row */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={9} className="ts-drawer-cell">
                            <div className="ts-drawer-box">
                              {/* Technical / Non-Technical Toggle Pills */}
                              <div className="ts-pill-group">
                                <button
                                  type="button"
                                  className={`ts-cat-pill ${
                                    selectedCategory === "Technical"
                                      ? "active"
                                      : ""
                                  }`}
                                  onClick={() =>
                                    setSelectedCategory("Technical")
                                  }
                                >
                                  <i className="fa-solid fa-gear"></i>
                                  Technical
                                </button>

                                <button
                                  type="button"
                                  className={`ts-cat-pill ${
                                    selectedCategory === "Non-Technical"
                                      ? "active"
                                      : ""
                                  }`}
                                  onClick={() =>
                                    setSelectedCategory("Non-Technical")
                                  }
                                >
                                  <i className="fa-solid fa-user-tie"></i>
                                  Non-Technical
                                </button>
                              </div>

                              {/* Remarks Textarea */}
                              <div className="ts-remarks-group">
                                <label className="ts-remarks-label">
                                  Remarks <span className="ts-req">*</span>
                                </label>
                                <textarea
                                  rows="3"
                                  maxLength={2000}
                                  className="ts-remarks-textarea"
                                  placeholder="Enter segregation remarks..."
                                  value={remarks}
                                  onChange={(e) => setRemarks(e.target.value)}
                                  disabled={submitting}
                                />
                                <div className="ts-char-counter">
                                  {remarks.length} / 2000
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="ts-drawer-actions">
                                <button
                                  type="button"
                                  className={`ts-btn-forward ${
                                    selectedCategory === "Non-Technical"
                                      ? "enabled"
                                      : ""
                                  }`}
                                  disabled={
                                    submitting ||
                                    selectedCategory !== "Non-Technical"
                                  }
                                  onClick={() =>
                                    handleSegregateSubmit(
                                      ticketId,
                                      "Non-Technical",
                                    )
                                  }
                                >
                                  <i className="fa-solid fa-share"></i>
                                  Forward
                                </button>

                                <button
                                  type="button"
                                  className={`ts-btn-approve ${
                                    selectedCategory === "Technical"
                                      ? "enabled"
                                      : ""
                                  }`}
                                  disabled={
                                    submitting ||
                                    selectedCategory !== "Technical"
                                  }
                                  onClick={() =>
                                    handleSegregateSubmit(ticketId, "Technical")
                                  }
                                >
                                  <i className="fa-solid fa-check"></i>
                                  Approve
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Centered Small Popup Alert Modal */}
      {popup.isOpen && (
        <div className="ts-modal-backdrop" onClick={closePopup}>
          <div
            className="ts-modal-box"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div
              className={`ts-modal-icon ${
                popup.type === "success" ? "ts-icon-success" : "ts-icon-error"
              }`}
            >
              <i
                className={
                  popup.type === "success"
                    ? "fa-solid fa-circle-check"
                    : "fa-solid fa-circle-exclamation"
                }
              ></i>
            </div>
            <h3 className="ts-modal-title">{popup.title}</h3>
            <p className="ts-modal-message">{popup.text}</p>
            <button
              type="button"
              className={`ts-modal-btn ${
                popup.type === "success"
                  ? "ts-btn-ok-success"
                  : "ts-btn-ok-error"
              }`}
              onClick={closePopup}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketSegregation;
