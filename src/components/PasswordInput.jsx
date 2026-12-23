import { useState } from "react";

function PasswordInput({ prefix, name, value, onChange }) {
  const [show, setShow] = useState(false);

  return (
    <div
      style={{ position: "relative", display: "flex", alignItems: "center" }}
    >
      <input
        className={`${prefix}-input`}
        type={show ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        style={{ paddingRight: "55px" }}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        style={{
          position: "absolute",
          right: "10px",
          background: "none",
          border: "none",
          color: "#2563eb",
          cursor: "pointer",
          fontSize: "0.85rem",
          fontWeight: "600",
        }}
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export default PasswordInput;
