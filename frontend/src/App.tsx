import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import { useAuth } from "./hooks/useAuth";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import LoginPage from "./components/auth/LoginPage";
import OTPPage from "./components/auth/OTPPage";
import SelectBusinessPage from "./components/auth/SelectBusinessPage";

import AppLayout from "./components/layout/AppLayout";

import DashboardPage from "./pages/Dashboard/DashboardPage";
import ProductsPage from "./pages/Products/ProductsPage";
import StockPage from "./pages/Stock/StockPage";
import PurchasesPage from "./pages/Purchases/PurchasesPage";
import SalesPage from "./pages/Sales/SalesPage";
import CustomersPage from "./pages/customers/CustomersPage";
import ExpensesPage from "./pages/Expenses/ExpensesPage";
import LoansPage from "./pages/Loans/LoansPage";
import ReportsPage from "./pages/Reports/ReportsPage";
import CategoriesPage from "./pages/Categories/CategoriesPage";

function App() {
    const {
        isLoading,
        initializationError,
        restoreSession,
    } = useAuth();

    if (isLoading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-100">
                <LoaderCircle
                    size={32}
                    className="animate-spin text-gray-900"
                />

                <p className="text-sm text-gray-500">
                    Loading Supermarket Manager...
                </p>
            </div>
        );
    }

    if (initializationError) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
                <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center">
                    <h1 className="text-xl font-semibold">
                        Connection unavailable
                    </h1>

                    <p className="mt-3 text-sm text-gray-500">
                        {initializationError}
                    </p>

                    <button
                        type="button"
                        onClick={() => void restoreSession()}
                        className="mt-6 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/verify-otp"
                    element={<OTPPage />}
                />

                <Route
                    path="/select-business"
                    element={<SelectBusinessPage />}
                />

                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                        <Route
                            path="/"
                            element={<DashboardPage />}
                        />

                        <Route
                            path="/products"
                            element={<ProductsPage />}
                        />

                        <Route
                            path="/stock"
                            element={<StockPage />}
                        />

                        <Route
                            path="/purchases"
                            element={<PurchasesPage />}
                        />

                        <Route
                            path="/sales"
                            element={<SalesPage />}
                        />

                        <Route
                            path="/customers"
                            element={<CustomersPage />}
                        />

                        <Route
                            path="/expenses"
                            element={<ExpensesPage />}
                        />

                        <Route
                            path="/loans"
                            element={<LoansPage />}
                        />

                        <Route
                            path="/reports"
                            element={<ReportsPage />}
                        />

                        <Route
                            path="/categories"
                            element={<CategoriesPage />}
                        />
                    </Route>
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;