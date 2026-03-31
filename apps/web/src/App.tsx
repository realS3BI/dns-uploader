import { Link, Navigate, Route, Routes } from "react-router-dom";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectSettingsPage } from "./pages/ProjectSettingsPage";
import { ZonesPage } from "./pages/ZonesPage";
import { RecordsPage } from "./pages/RecordsPage";
import { LoginPage } from "./pages/LoginPage";

const Shell = ({ children }: { children: React.ReactNode }) => {
  const { signOut } = useAuthActions();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">dns-manager</div>
        <nav className="nav">
          <Link to="/projects">Projects</Link>
        </nav>
        <button type="button" onClick={() => void signOut()}>
          Sign out
        </button>
      </header>
      <main className="content">{children}</main>
    </div>
  );
};

export const App = () => {
  const { isAuthenticated, isLoading } = useConvexAuth();

  if (isLoading) {
    return <div className="center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId/settings" element={<ProjectSettingsPage />} />
        <Route path="/projects/:projectId/zones" element={<ZonesPage />} />
        <Route path="/projects/:projectId/zones/:zoneId/records" element={<RecordsPage />} />
      </Routes>
    </Shell>
  );
};
