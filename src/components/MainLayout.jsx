import { Outlet } from "react-router-dom";
import RoleSidebar from "./RoleSidebar";
import "../css/tmsPortal.css";

const MainLayout = () => {
  return (
    <div className="tms-layout-wrapper">
      <RoleSidebar />
      <section className="tms-main-content">
        <Outlet />
      </section>
    </div>
  );
};

export default MainLayout;
