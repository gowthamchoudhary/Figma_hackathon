import { createBrowserRouter, Navigate } from "react-router";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import WorldPage from "./pages/WorldPage";
import WorkspacesPage from "./pages/WorkspacesPage";

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/signup", element: <SignupPage /> },
  { path: "/app", element: <WorkspacesPage /> },
  { path: "/app/canvas", element: <DashboardPage /> },
  { path: "/app/world/:workspaceId", element: <WorldPage /> },
  { path: "*", element: <Navigate to="/" replace /> },
]);
