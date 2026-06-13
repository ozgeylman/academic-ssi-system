import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import IssuerPage from "./pages/IssuerPage";
import HolderPage from "./pages/HolderPage";
import VerifierPage from "./pages/VerifierPage";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/issuer" element={<IssuerPage />} />
          <Route path="/holder" element={<HolderPage />} />
          <Route path="/verifier" element={<VerifierPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
