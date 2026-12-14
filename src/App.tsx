import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getStoredToken } from './api/client';
import { DashboardPage } from './pages/DashboardPage';
import { LedgerPage } from './pages/LedgerPage';
import { LoanDetailPage } from './pages/LoanDetailPage';
import { LoansListPage } from './pages/LoansListPage';
import { LoginPage } from './pages/LoginPage';
import { NewLoanPage } from './pages/NewLoanPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return getStoredToken() ? <>{children}</> : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/loans"
          element={
            <PrivateRoute>
              <LoansListPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/loans/new"
          element={
            <PrivateRoute>
              <NewLoanPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/loans/:loanId"
          element={
            <PrivateRoute>
              <LoanDetailPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/ledger"
          element={
            <PrivateRoute>
              <LedgerPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
