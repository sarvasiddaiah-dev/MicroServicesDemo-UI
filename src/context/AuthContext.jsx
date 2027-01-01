import { createContext, useState, useEffect } from "react";
import api from "../axiosConfiguration/Api";

//// Step 1: Context create చేయడం (ఖాళీ బాక్స్)
export const AuthContext = createContext();

// Step 2: Provider - value ని box లో పెట్టి, పిల్ల components కి ఇస్తుంది
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Page load అయినప్పుడు, localStorage లో token ఉందేమో చూడటం
  // Page load అయినప్పుడు, localStorage లో user ఉందేమో చూడటం & session verify చేయడం
useEffect(() => {
  const initAuth = async () => {
    try {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));

        // Optional: Backend lo /Auth/me unte cookie valid ga undo ledo verify cheyadam
        // Cookie delete/expire ayithe 401 vastundi -> Api.js interceptor login page ki redirect chestundi
        await api.get("/Auth/me");
      }
    } catch (error) {
      console.error("Session verification or user parse failed", error);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  initAuth();
}, []);

  // REGISTER function
  const register = async (formData) => {
    const data = await api.post("/Auth/register", formData);
    return data; // { userId, success, message }
  };

  // LOGIN function
  const login = async (mobileNumber, password) => {
    const data = await api.post("/Auth/login", { mobileNumber, password });

    // If API returns 200 OK with { success: false, message: "..." }
    if (data?.success === false) {
      return data;
    }

    // Support both flat { token, refreshToken, ... } and nested { data: { token, ... } }
    const authPayload = data?.token ? data : data?.data;

    if (authPayload?.token) {
      localStorage.setItem("token", authPayload.token);
      if (authPayload.refreshToken) {
        localStorage.setItem("refreshToken", authPayload.refreshToken);
      }
      localStorage.setItem("user", JSON.stringify(authPayload));
      setUser(authPayload);
    }

    return data;
  };

  const departmentLogin = async (userId, password) => {
  const data = await api.post("/Auth/department-login", { userId, password });

  // If API returns 200 OK with { success: false, message: "..." }
  if (data?.success === false) {
    return data;
  }

  // Support both flat { userId, roleId, ... } and nested { data: { ... } }
  const authPayload = data?.data || data;

  // Token HTTP-only cookie lo undi kabatti, userId / roleId check chesi user state save cheyali
  if (authPayload?.userId || authPayload?.roleId || authPayload?.RoleId) {
    // Old tokens localStorage lo migilipokunda clean cheyadam
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");

    localStorage.setItem("user", JSON.stringify(authPayload));
    setUser(authPayload);
  }

  return data;
};
  // CHANGE PASSWORD function
  const changePassword = async (passwordData) => {
    const data = await api.put("/Auth/change-password", passwordData);
    return data; // { success: true, message: "Password changed successfully" }
  };

  // FORGOT PASSWORD - Step 1: Send OTP
  const forgotPassword = async (mobileNumber) => {
    const data = await api.post("/Auth/forgot-password", { mobileNumber });
    return data; // { success: true, message: "OTP generated successfully", otp: "123456" }
  };

  // FORGOT PASSWORD - Step 2: Verify OTP
  const verifyOtp = async (mobileNumber, otp) => {
    const data = await api.post("/Auth/verify-otp", { mobileNumber, otp });
    return data; // { success: true, message: "OTP verified successfully" }
  };

  // FORGOT PASSWORD - Step 3: Reset Password
  const resetPassword = async ({
    mobileNumber,
    otp,
    newPassword,
    confirmPassword,
  }) => {
    const data = await api.post("/Auth/reset-password", {
      mobileNumber,
      otp,
      newPassword,
      confirmPassword,
    });
    return data; // { success: true, message: "Password updated successfully" } or string
  };

 
  // LOGOUT function
const logout = async () => {
  try {
    await api.post("/Auth/logout", {});
  } catch (err) {
    console.error("Logout API error:", err);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setUser(null);
  }
};
  // ================= TMS CONTROLLER API FUNCTIONS =================
  // 1. Group A: Raise Ticket (FormData with PDF)
  const raiseTicket = async (formData) => {
    return await api.post("/Tms/raise", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  // 2. Dashboard Stats (Group A, B, C)
  const getDashboardStats = async ({
    roleId,
    userId,
    fromDate,
    toDate,
  } = {}) => {
    return await api.get("/Tms/dashboard", {
      params: { roleId, userId, fromDate, toDate },
    });
  };

  // 3. Group B: Segregate Ticket (Technical / Non-Technical)
  const segregateTicket = async (payload) => {
    return await api.post("/Tms/segregate", payload);
  };

  // 4. Group C (PDCMRO / DIG): Return to NIC HoD with Remarks & Optional PDF
  const forwarderRespond = async (formData) => {
    return await api.post("/Tms/forwarder-respond", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  // 5. Group B: Resolve Ticket (FormData)
  const resolveTicket = async (formData) => {
    return await api.post("/Tms/resolve", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  // 6. Get Tickets List by Stage
  // Stages: UNSEGREGATED | PENDING_TECH | PENDING_NONTECH | PDCMRO_PENDING | RESOLVED | USER_HISTORY
  const getTicketsByStage = async (stage, userId = null) => {
    return await api.get(`/Tms/tickets/${stage}`, {
      params: userId ? { userId } : {},
    });
  };

  // 7. Helper to open uploaded PDF documents using Api.js baseURL
  const openDocument = (docPath) => {
    if (!docPath) {
      alert("No document attached.");
      return;
    }
    const baseHost = (api.defaults.baseURL || "").replace(/\/api\/?$/i, "");
    const cleanPath = docPath.replace(/\\/g, "/");
    const url = cleanPath.startsWith("http")
      ? cleanPath
      : `${baseHost}/${cleanPath.replace(/^\/+/, "")}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  // ఈ value ని, ఈ Provider లోపల ఉన్న అందరు components కి ఇస్తున్నాం
  const value = {
    user,
    loading,
    isLoggedIn: !!user,
    register,
    login,
    departmentLogin,
    changePassword,
    forgotPassword,
    verifyOtp,
    resetPassword,
    logout,

    // TMS methods
    raiseTicket,
    getDashboardStats,
    segregateTicket,
    forwarderRespond,
    resolveTicket,
    getTicketsByStage,
    openDocument,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
