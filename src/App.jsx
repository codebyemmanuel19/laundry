import { Routes, Route, Navigate } from 'react-router-dom';
import { getToken } from './api.js';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Receipt from './pages/Receipt.jsx';
import PublicReceipt from './pages/PublicReceipt.jsx';
import Layout from './components/Layout.jsx';

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/r/:token" element={<PublicReceipt />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewOrder />} />
        <Route path="/orders/:id" element={<Receipt />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}