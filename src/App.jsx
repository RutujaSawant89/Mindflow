// webpage/src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./screens/Landing";
import Login from "./screens/Login";
import Register from "./screens/Register";
import ADHDAssessment from "./screens/ADHDAssessment";
import Profile from "./screens/Profile";
/* import FinalReportDownload from "./screens/FinalReportDownload"; */
import ToolsHub from "./screens/ToolsHub";
import Parent from "./screens/VanderbiltParent"
import Doctor from "./screens/Doctor";
import Trial from "./screens/trial";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/ques" 
              element={<ADHDAssessment />} 
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route path="/trial" element={<Trial />} />
     {/*        <Route path="/report" element={<FinalReportDownload />} /> */}
            <Route path="/tools" element={<ToolsHub />} />
            <Route path="/parent" element={<Parent />} />
            <Route path="/doctor" element={<Doctor />} />

          </Routes>
        </main>

        {/* <footer className="text-center text-xs text-gray-400 py-6 border-t bg-white">
          © {new Date().getFullYear()} MindFlow — Screening tool only
        </footer> */}
      </div>
    </BrowserRouter>
  );
}
