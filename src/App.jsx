import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PortalLayout from './components/layout/PortalLayout';
import DashboardPage from './pages/DashboardPage';
import CreateDocumentPage from './pages/CreateDocumentPage';
import MyDocumentsPage from './pages/MyDocumentsPage';
import TemplateGalleryPage from './pages/TemplateGalleryPage';
import SavedTemplatesPage from './pages/SavedTemplatesPage';
import UploadedAssetsPage from './pages/UploadedAssetsPage';
import SettingsPage from './pages/SettingsPage';
import EditorPage from './pages/EditorPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PortalLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/create" element={<CreateDocumentPage />} />
          <Route path="/documents" element={<MyDocumentsPage />} />
          <Route path="/templates" element={<TemplateGalleryPage />} />
          <Route path="/saved-templates" element={<SavedTemplatesPage />} />
          <Route path="/assets" element={<UploadedAssetsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
