import React, { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import "../css/tmsPortal.css";

const TicketsStageList = ({ stage, title }) => {
  const { user, getTicketsByStage } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchList = async () => {
      setLoading(true);
      try {
        const res = await getTicketsByStage(stage, user?.userId);
        setTickets(res?.data || []);
      } catch (err) {
        console.error(`Failed to load ${stage}:`, err);
      } finally {
        setLoading(false);
      }
    };
    fetchList();
  }, [stage, user]);

  return (
    <div>
      <h2 className="tms-page-title">{title}</h2>
      <div className="tms-card-box">
        {loading ? (
          <p>Loading records...</p>
        ) : tickets.length === 0 ? (
          <p style={{ color: "#6C757D" }}>No records found.</p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13.5px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#FAEBF2", color: "#6C1340" }}>
                <th style={thStyle}>Ticket ID</th>
                <th style={thStyle}>Category</th>
                <th style={thStyle}>Subject</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Resolution Remarks</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => {
                const id = t.ticketId || t.TicketId || t.id;
                return (
                  <tr key={id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={tdStyle}>
                      <strong>{id}</strong>
                    </td>
                    <td style={tdStyle}>
                      {t.issueCategory || t.IssueCategory}
                    </td>
                    <td style={tdStyle}>{t.subject || t.Subject}</td>
                    <td style={tdStyle}>{t.status || t.Status}</td>
                    <td style={tdStyle}>
                      {t.resolutionRemarks || t.ResolutionRemarks || "-"}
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

const thStyle = {
  textAlign: "left",
  padding: "11px 12px",
  borderBottom: "2px solid #EBADCC",
};
const tdStyle = { padding: "11px 12px" };

export default TicketsStageList;
