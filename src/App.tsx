import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import NewPostPage from './pages/NewPostPage';
import DetailPage from './pages/DetailPage';
import EditPostPage from './pages/EditPostPage';
import MemoPage from './pages/MemoPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/memo" element={<MemoPage />} />
        <Route path="/new" element={<NewPostPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/detail/:id" element={<DetailPage />} />
        <Route path="/edit/:id" element={<EditPostPage />} />
      </Routes>
    </BrowserRouter>
  );
}