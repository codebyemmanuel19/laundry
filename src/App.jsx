import { Privacy, Terms } from './pages/Legal.jsx';
import { Routes, Route, Navigate } from 'react-router-dom';
import { getToken } from './api.js';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Receipt from './pages/Receipt.jsx';
import Orders from './pages/Orders.jsx';
import Customers from './pages/Customers.jsx';
import CustomerProfile from './pages/CustomerProfile.jsx';
import Settings from './pages/Settings.jsx';
import PublicReceipt from './pages/PublicReceipt.jsx';
import Layout from './components/Layout.jsx';

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/r/:token" element={<PublicReceipt />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewOrder />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<Receipt />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<CustomerProfile />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}