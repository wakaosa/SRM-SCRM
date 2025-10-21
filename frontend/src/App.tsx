import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Suppliers from './pages/Suppliers';
import SupplierDetail from './pages/SupplierDetail';
import RiskManagement from './pages/RiskManagement';
import RFQList from './pages/RFQList';
import PurchaseOrders from './pages/PurchaseOrders';
import { authService } from './services/auth.service';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return authService.isAuthenticated() ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="suppliers/:id" element={<SupplierDetail />} />
        <Route path="risks" element={<RiskManagement />} />
        <Route path="rfqs" element={<RFQList />} />
        <Route path="purchase-orders" element={<PurchaseOrders />} />
      </Route>
    </Routes>
  );
}

export default App;
