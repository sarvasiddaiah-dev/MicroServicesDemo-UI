import React from "react";

function FormField({ prefix, label, required, optional, children }) {
  return (
    <div className={`${prefix}-field`}>
      <label className={`${prefix}-label`}>
        {label}
        {required && <span style={{ color: "red", marginLeft: "4px" }}>*</span>}
        {optional && (
          <span
            style={{ color: "#6b7280", fontSize: "0.8rem", marginLeft: "4px" }}
          >
            (Optional)
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

export default FormField;
