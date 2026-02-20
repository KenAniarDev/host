import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "@fontsource/inter";
import "@fontsource/jetbrains-mono";
import { BrowserRouter, Routes, Route } from "react-router";
import HomePage from "./pages/home-page.tsx";
import ServicesPage from "./pages/services-page.tsx";
import MainLayout from "@/layouts/main-layout.tsx";
import NotFoundPage from "@/pages/not-found-page.tsx";
import ServiceLoaderPage from "./pages/service-loader-page.tsx";
import TestPage from "./pages/test-page.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:moduleId" element={<ServiceLoaderPage />} />
          <Route path="/test" element={<TestPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
