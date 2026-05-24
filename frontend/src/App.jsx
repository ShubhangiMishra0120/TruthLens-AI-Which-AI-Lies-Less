import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute   from "./components/ProtectedRoute.jsx";
import Navbar           from "./components/Navbar.jsx";

import Landing          from "./pages/Landing.jsx";
import Login            from "./pages/Login.jsx";
import Register         from "./pages/Register.jsx";
import Dashboard        from "./pages/Dashboard.jsx";
import History          from "./pages/History.jsx";
import EvaluationRunner from "./pages/EvaluationRunner.jsx";
import Results          from "./pages/Results.jsx";
import Analytics        from "./pages/Analytics.jsx";
import Verification     from "./pages/Verification.jsx";

const Layout = ({ children }) => (
  <>
    <Navbar />
    {children}
  </>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <Layout><Landing /></Layout>
          } />

          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/history" element={
            <ProtectedRoute>
              <Layout><History /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/evaluate" element={
            <ProtectedRoute>
              <Layout><EvaluationRunner /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/results" element={
            <ProtectedRoute>
              <Layout><Results /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute>
              <Layout><Analytics /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/verification/:id" element={
            <ProtectedRoute>
              <Layout><Verification /></Layout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}