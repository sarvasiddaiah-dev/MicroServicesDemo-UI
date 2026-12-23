import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import useAuth from "./context/useAuth";
import TmsDashboard from "./tms/TmsDashboard";
import RaiseTicket from "./tms/RaiseTicket";
import TicketSegregation from "./tms/TicketSegregation";
import SegregatorPendingTickets from "./tms/SegregatorPendingTickets";
import PdcmroPendingTickets from "./tms/PdcmroPendingTickets";
import TicketsStageList from "./tms/TicketsStageList";

import Navbar from "./components/Navbar";
import MainLayout from "./components/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DepartmentLogin from "./pages/DepartmentLogin";
import Dashboard from "./pages/Dashboard";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";

// Role Groups Definition
const ROLE_GROUPS = {
  RAISER: {
    roles: ["JC", "DSLO", "DR"],
    defaultPath: "/raiser/dashboard",
  },
  SEGREGATOR: {
    roles: ["WEBLAND","BHUNAKSHA"],
    defaultPath: "/segregator/dashboard",
  },
  NON_TECH_RESOLVER: {
    roles: ["PDCMRO", "DIG"],
    defaultPath: "/resolver/dashboard",
  },
};

const getRoleGroupConfig = (roleId = "") => {
  const normalized = roleId.trim().toUpperCase();
  return (
    Object.values(ROLE_GROUPS).find((group) =>
      group.roles.includes(normalized),
    ) || null
  );
};

// Group-based Route Guard
const GroupProtectedRoute = ({ allowedRoles, fallbackPath }) => {
  const { user } = useAuth();
  const role = (user?.roleId || user?.RoleId || "").trim().toUpperCase();

  if (!allowedRoles.includes(role)) {
    return <Navigate to={fallbackPath} replace />;
  }
  return <Outlet />;
};

function AppContent() {
  const { user, isLoggedIn, loading } = useAuth();
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("home");
  const [loginType, setLoginType] = useState("citizen");

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>Loading...</div>
    );
  }

  const roleConfig = getRoleGroupConfig(user?.roleId || user?.RoleId);
  const isDepartmentUser = isLoggedIn && !!roleConfig;
  const defaultRedirect = roleConfig ? roleConfig.defaultPath : "/dashboard";

  const isHomePage = !isLoggedIn && activePage === "home";

  const handlePublicNavigate = (page, role) => {
    if (role) {
      setLoginType(role);
    }
    setActivePage(page);
    navigate("/");
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      {isLoggedIn ? (
        <Navbar />
      ) : (
        !isHomePage && (
          <Home activePage={activePage} onNavigate={handlePublicNavigate} />
        )
      )}

      <main style={{ padding: isHomePage || isDepartmentUser ? "0" : "20px" }}>
        {isLoggedIn ? (
          <Routes>
            {/* Citizen Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/change-password" element={<ChangePassword />} />

            {/* 1. Ticket Raisers: JC, DSLO, DR */}
            <Route
              element={
                <GroupProtectedRoute
                  allowedRoles={ROLE_GROUPS.RAISER.roles}
                  fallbackPath={defaultRedirect}
                />
              }
            >
              <Route path="/raiser" element={<MainLayout />}>
                <Route path="dashboard" element={<TmsDashboard />} />
                <Route path="raise-ticket" element={<RaiseTicket />} />
                <Route
                  path="tickets-history"
                  element={
                    <TicketsStageList
                      stage="USER_HISTORY"
                      title="Tickets History"
                    />
                  }
                />
              </Route>
            </Route>

            {/* 2. Ticket Segregators & Resolvers: WEBLAND, BHUNAKSHA */}
            <Route
              element={
                <GroupProtectedRoute
                  allowedRoles={ROLE_GROUPS.SEGREGATOR.roles}
                  fallbackPath={defaultRedirect}
                />
              }
            >
              <Route path="/segregator" element={<MainLayout />}>
                <Route path="dashboard" element={<TmsDashboard />} />
                <Route
                  path="ticket-segregation"
                  element={<TicketSegregation />}
                />
                <Route
                  path="pending-tickets"
                  element={<SegregatorPendingTickets />}
                />
                <Route
                  path="resolved-tickets"
                  element={
                    <TicketsStageList
                      stage="RESOLVED"
                      title="Resolved Tickets"
                    />
                  }
                />
              </Route>
            </Route>

            {/* 3. Non-Technical Resolvers: PDCMRO, DIG */}
            <Route
              element={
                <GroupProtectedRoute
                  allowedRoles={ROLE_GROUPS.NON_TECH_RESOLVER.roles}
                  fallbackPath={defaultRedirect}
                />
              }
            >
              <Route path="/resolver" element={<MainLayout />}>
                <Route path="dashboard" element={<TmsDashboard />} />
                <Route
                  path="pending-tickets"
                  element={<PdcmroPendingTickets />}
                />
                <Route
                  path="resolved-tickets"
                  element={
                    <TicketsStageList
                      stage="RESOLVED"
                      title="Resolved Tickets"
                    />
                  }
                />
              </Route>
            </Route>

            {/* Default fallback */}
            <Route
              path="*"
              element={<Navigate to={defaultRedirect} replace />}
            />
          </Routes>
        ) : activePage === "home" ? (
          <Home onNavigate={handlePublicNavigate} />
        ) : activePage === "register" ? (
          <Register goToLogin={() => setActivePage("login")} />
        ) : activePage === "forgot-password" ? (
          <ForgotPassword goToLogin={() => setActivePage("login")} />
        ) : loginType === "department" ? (
          <DepartmentLogin />
        ) : (
          <Login
            loginType={loginType}
            goToRegister={() => setActivePage("register")}
            goToForgotPassword={() => setActivePage("forgot-password")}
            onLoginSuccess={() => setActivePage("dashboard")}
          />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
