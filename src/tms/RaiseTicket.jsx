import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import "../css/RaiseTicket.css";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// Department-wise Purpose Options (Match with your DB PurposeId values)
const DEPARTMENT_PURPOSES = {
  WEBLAND: [
    { id: 1, label: "Khata / Adangal Mismatch" },
    { id: 2, label: "Mutation / E-Passbook Sync Issue" },
    { id: 3, label: "Digital Signature / Biometric Failure" },
  ],
  BHUNAKSHA: [
    { id: 4, label: "LPM / FMB Boundary Error" },
    { id: 5, label: "Sub-Division / Survey Missing" },
    { id: 6, label: "Village Map Geo-Referencing Issue" },
  ],
};

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const RaiseTicket = () => {
  const { user, raiseTicket } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}");

  const [formData, setFormData] = useState({
    Department: "WEBLAND",
    PurposeId: "",
    District: "",
    Mandal: "",
    VillageCode: "",
    LpmNo: "",
    ApplicationNumber: "",
    ContactPersonName: "",
    ContactPersonDesignation: "",
    ContactPersonMobile: "",
    Issue: "",
  });

  const [supportingDocument, setSupportingDocument] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [popup, setPopup] = useState({
    isOpen: false,
    type: "", // "success" | "error"
    title: "",
    text: "",
    ticketId: "",
  });

  const showPopup = (type, title, text, ticketId = "") => {
    setPopup({ isOpen: true, type, title, text, ticketId });
  };

  const closePopup = () => {
    setPopup((prev) => ({ ...prev, isOpen: false }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "Department" ? { PurposeId: "" } : {}),
      ...(name === "District"
        ? { Mandal: "", VillageCode: "", LpmNo: "" }
        : {}),
      ...(name === "Mandal" ? { VillageCode: "", LpmNo: "" } : {}),
      ...(name === "VillageCode" ? { LpmNo: "" } : {}),
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate PDF type
    if (file.type !== "application/pdf") {
      e.target.value = "";
      setSupportingDocument(null);
      showPopup(
        "error",
        "Invalid File Type",
        "Only PDF documents (.pdf) are allowed. Please select a valid PDF file.",
      );
      return;
    }

    // Validate 5 MB max size
    if (file.size > MAX_FILE_SIZE_BYTES) {
      e.target.value = "";
      setSupportingDocument(null);
      showPopup(
        "error",
        "File Size Exceeded",
        `Selected file is ${formatFileSize(file.size)}. Maximum allowed PDF size is 5 MB.`,
      );
      return;
    }

    setSupportingDocument(file);
  };

  const removeSelectedFile = (e) => {
    e.stopPropagation();
    setSupportingDocument(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.Department ||
      !formData.PurposeId ||
      !formData.District ||
      !formData.Mandal ||
      !formData.VillageCode ||
      !formData.LpmNo ||
      !formData.ApplicationNumber.trim() ||
      !formData.ContactPersonName.trim() ||
      !formData.ContactPersonDesignation.trim() ||
      !formData.ContactPersonMobile.trim() ||
      !formData.Issue.trim() ||
      !supportingDocument
    ) {
      showPopup(
        "error",
        "Missing Required Fields",
        "Please fill all mandatory fields (*) and upload the supporting PDF document.",
      );
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.ContactPersonMobile.trim())) {
      showPopup(
        "error",
        "Invalid Mobile Number",
        "Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
      );
      return;
    }

    if (supportingDocument.size > MAX_FILE_SIZE_BYTES) {
      showPopup(
        "error",
        "File Size Exceeded",
        "Supporting PDF document must not exceed 5 MB.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("UserId", currentUser.userId || "");
      fd.append("Department", formData.Department);
      fd.append("PurposeId", Number(formData.PurposeId));
      fd.append("District", formData.District);
      fd.append("Mandal", formData.Mandal);
      fd.append("VillageCode", formData.VillageCode);
      fd.append("LpmNo", formData.LpmNo);
      fd.append("ApplicationNumber", formData.ApplicationNumber.trim());
      fd.append("ContactPersonName", formData.ContactPersonName.trim());
      fd.append(
        "ContactPersonDesignation",
        formData.ContactPersonDesignation.trim(),
      );
      fd.append("ContactPersonMobile", formData.ContactPersonMobile.trim());
      fd.append("Issue", formData.Issue.trim());
      fd.append("SupportingDocument", supportingDocument);

      const res = await raiseTicket(fd);

      if (res?.success === false) {
        showPopup(
          "error",
          "Submission Failed",
          res.message || "Failed to raise ticket. Please try again.",
        );
        return;
      }

      showPopup(
        "success",
        "Ticket Submitted!",
        res?.message || "Your ticket has been raised successfully.",
        res?.ticketId || "",
      );

      setFormData({
        Department: "WEBLAND",
        PurposeId: "",
        District: "",
        Mandal: "",
        VillageCode: "",
        LpmNo: "",
        ApplicationNumber: "",
        ContactPersonName: "",
        ContactPersonDesignation: "",
        ContactPersonMobile: "",
        Issue: "",
      });
      setSupportingDocument(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      showPopup(
        "error",
        "Connection Error",
        err.response?.data?.message ||
          "Error raising ticket. Please check API connection.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tms-page-wrapper">
      {/* Breadcrumb */}
      <div className="tms-breadcrumb">
        <span
          className="tms-breadcrumb-link"
          onClick={() => navigate("/raiser/dashboard")}
        >
          Dashboard
        </span>
        <span className="tms-breadcrumb-sep">/</span>
        <span>Ticket Management</span>
        <span className="tms-breadcrumb-sep">/</span>
        <span className="tms-breadcrumb-current">Raise Ticket</span>
      </div>

      {/* Main Card */}
      <div className="tms-raise-card">
        {/* Card Header */}
        <div className="tms-raise-header">
          <div className="tms-header-icon">
            <i className="fa-solid fa-ticket"></i>
          </div>
          <div className="tms-header-text">
            <h2>Raise a New Ticket</h2>
            <p>
              Fill in the location and issue details with a supporting PDF (Max
              5 MB).
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="tms-raise-form" noValidate>
          {/* Section 1: Location & Department */}
          <div className="tms-section-label">
            <i className="fa-solid fa-location-dot"></i> Department &amp;
            Location Details
          </div>

          <div className="tms-grid-6">
            <div className="tms-field">
              <label>
                Department <span className="tms-req">*</span>
              </label>
              <select
                name="Department"
                value={formData.Department}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="WEBLAND">Webland</option>
                <option value="BHUNAKSHA">Bhunaksha</option>
              </select>
            </div>

            <div className="tms-field">
              <label>
                Purpose <span className="tms-req">*</span>
              </label>
              <select
                name="PurposeId"
                value={formData.PurposeId}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="">-- Select Purpose --</option>
                {DEPARTMENT_PURPOSES[formData.Department].map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="tms-field">
              <label>
                District <span className="tms-req">*</span>
              </label>
              <select
                name="District"
                value={formData.District}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="">Select District</option>
                <option value="KURNOOL">Kurnool</option>
                <option value="NTR">NTR</option>
                <option value="GUNTUR">Guntur</option>
              </select>
            </div>

            <div className="tms-field">
              <label>
                Mandal <span className="tms-req">*</span>
              </label>
              <select
                name="Mandal"
                value={formData.Mandal}
                onChange={handleChange}
                disabled={submitting || !formData.District}
              >
                <option value="">Select Mandal</option>
                <option value="MANDAL_01">Mandal 01</option>
                <option value="MANDAL_02">Mandal 02</option>
              </select>
            </div>

            <div className="tms-field">
              <label>
                Village <span className="tms-req">*</span>
              </label>
              <select
                name="VillageCode"
                value={formData.VillageCode}
                onChange={handleChange}
                disabled={submitting || !formData.Mandal}
              >
                <option value="">Select Village</option>
                <option value="0812001">Village 01</option>
                <option value="0812002">Village 02</option>
              </select>
            </div>

            <div className="tms-field">
              <label>
                LPM <span className="tms-req">*</span>
              </label>
              <select
                name="LpmNo"
                value={formData.LpmNo}
                onChange={handleChange}
                disabled={submitting || !formData.VillageCode}
              >
                <option value="">Select LPM</option>
                <option value="LPM-101">LPM-101</option>
                <option value="LPM-102">LPM-102</option>
              </select>
            </div>
          </div>

          {/* Section 2: Application, Contact & Issue */}
          <div className="tms-section-label">
            <i className="fa-solid fa-file-lines"></i> Application &amp; Issue
            Details
          </div>

          <div className="tms-grid-2">
            {/* Left Column */}
            <div className="tms-col-stack">
              <div className="tms-field">
                <label>
                  Application Number / Document Number{" "}
                  <span className="tms-req">*</span>
                </label>
                <input
                  type="text"
                  name="ApplicationNumber"
                  placeholder="Enter application / document number"
                  value={formData.ApplicationNumber}
                  onChange={handleChange}
                  disabled={submitting}
                />
              </div>

              <div className="tms-field">
                <label>
                  Contact Person Name <span className="tms-req">*</span>
                </label>
                <input
                  type="text"
                  name="ContactPersonName"
                  placeholder="Enter contact person name"
                  value={formData.ContactPersonName}
                  onChange={handleChange}
                  disabled={submitting}
                />
              </div>

              <div className="tms-grid-2-inner">
                <div className="tms-field">
                  <label>
                    Designation <span className="tms-req">*</span>
                  </label>
                  <input
                    type="text"
                    name="ContactPersonDesignation"
                    placeholder="Enter designation"
                    value={formData.ContactPersonDesignation}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                </div>

                <div className="tms-field">
                  <label>
                    Mobile Number <span className="tms-req">*</span>
                  </label>
                  <input
                    type="tel"
                    name="ContactPersonMobile"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={formData.ContactPersonMobile}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Issue Description */}
            <div className="tms-field tms-textarea-col">
              <label>
                Issue Description <span className="tms-req">*</span>
              </label>
              <textarea
                name="Issue"
                maxLength={1000}
                placeholder="Briefly describe the issue you are facing..."
                value={formData.Issue}
                onChange={handleChange}
                disabled={submitting}
              />
              <div className="tms-char-counter">
                <span>{formData.Issue.length}</span> / 1000
              </div>
            </div>
          </div>

          {/* Section 3: Supporting Document Upload */}
          <div className="tms-section-label">
            <i className="fa-solid fa-paperclip"></i> Supporting Document
          </div>

          <div
            className={`tms-upload-box ${supportingDocument ? "tms-upload-has-file" : ""}`}
            onClick={() => !submitting && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="tms-hidden-input"
              disabled={submitting}
            />

            {supportingDocument ? (
              <div className="tms-file-preview">
                <div className="tms-file-info">
                  <i className="fa-solid fa-file-pdf tms-pdf-icon"></i>
                  <div>
                    <div className="tms-file-name">
                      {supportingDocument.name}
                    </div>
                    <div className="tms-file-meta">
                      {formatFileSize(supportingDocument.size)} &bull; PDF
                      Document
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="tms-file-remove"
                  onClick={removeSelectedFile}
                  title="Remove file"
                  disabled={submitting}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            ) : (
              <div className="tms-upload-prompt">
                <div className="tms-upload-icon-circle">
                  <i className="fa-solid fa-cloud-arrow-up"></i>
                </div>
                <div className="tms-upload-title">
                  Click to upload Supporting Document
                </div>
                <div className="tms-upload-sub">
                  PDF format only &bull; Maximum file size:{" "}
                  <strong>5 MB</strong>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="tms-form-actions">
            <button
              type="button"
              className="tms-btn tms-btn-cancel"
              onClick={() => navigate("/raiser/dashboard")}
              disabled={submitting}
            >
              <i className="fa-solid fa-arrow-left"></i> Cancel
            </button>
            <button
              type="submit"
              className="tms-btn tms-btn-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i> Submitting...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-paper-plane"></i> Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Centered Small Popup Alert Modal */}
      {popup.isOpen && (
        <div className="tms-modal-backdrop" onClick={closePopup}>
          <div
            className="tms-modal-box"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div
              className={`tms-modal-icon ${
                popup.type === "success" ? "tms-icon-success" : "tms-icon-error"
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

            <h3 className="tms-modal-title">{popup.title}</h3>
            <p className="tms-modal-message">{popup.text}</p>

            {popup.ticketId && (
              <div className="tms-modal-ticket-id">
                <span>Ticket ID</span>
                <strong>{popup.ticketId}</strong>
              </div>
            )}

            <button
              type="button"
              className={`tms-modal-btn ${
                popup.type === "success"
                  ? "tms-btn-ok-success"
                  : "tms-btn-ok-error"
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

export default RaiseTicket;
