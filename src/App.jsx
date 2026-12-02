import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { StudioProvider } from "./context/StudioContext";
import Clients from "./pages/Clients";
import Dashboard from "./pages/Dashboard";
import Materials from "./pages/Materials";
import Payments from "./pages/Payments";
import Preview from "./pages/Preview";
import ProjectCreate from "./pages/ProjectCreate";
import Projects from "./pages/Projects";
import QuotationBuilder from "./pages/QuotationBuilder";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/new" element={<ProjectCreate />} />
        <Route path="quotation" element={<QuotationBuilder />} />
        <Route path="materials" element={<Materials />} />
        <Route path="preview" element={<Preview />} />
        <Route path="payments" element={<Payments />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const Router = window.location.protocol === "file:" ? HashRouter : BrowserRouter;
  return (
    <StudioProvider>
      <Router>
        <AppRoutes />
      </Router>
    </StudioProvider>
  );
}
