import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Employees from './pages/Employees';
import EmployeeProfile from './pages/EmployeeProfile';
import Positions from './pages/Positions';
import AttendancePage from './pages/Attendance';
import LeavesPage from './pages/Leaves';
import LeaveBalances from './pages/LeaveBalances';
import PayrollPage from './pages/Payroll';
import PayrollCalc from './pages/PayrollCalc';
import StockPage from './pages/Stock';
import StockTransactionsPage from './pages/StockTransactions';
import Shifts from './pages/Shifts';
import Users from './pages/Users';
import Reports from './pages/Reports';
import ActivityLog from './pages/ActivityLog';
import ImportPage from './pages/ImportPage';
import Documents from './pages/Documents';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/*" element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/departments" element={<Departments />} />
                      <Route path="/employees" element={<Employees />} />
                      <Route path="/employees/:id" element={<EmployeeProfile />} />
                      <Route path="/positions" element={<Positions />} />
                      <Route path="/attendance" element={<AttendancePage />} />
                      <Route path="/leaves" element={<LeavesPage />} />
                      <Route path="/leave-balances" element={<LeaveBalances />} />
                      <Route path="/payroll" element={<PayrollPage />} />
                      <Route path="/payroll-calc" element={<PayrollCalc />} />
                      <Route path="/stock" element={<StockPage />} />
                      <Route path="/stock-transactions" element={<StockTransactionsPage />} />
                      <Route path="/shifts" element={<Shifts />} />
                      <Route path="/employees/:id/documents" element={<Documents />} />
                      <Route path="/documents" element={<Documents />} />
                      <Route path="/users" element={<Users />} />
                      <Route path="/reports" element={<Reports />} />
                      <Route path="/activity" element={<ActivityLog />} />
                      <Route path="/import" element={<ImportPage />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
