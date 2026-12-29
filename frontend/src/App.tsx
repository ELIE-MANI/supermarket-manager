import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import { useAuth } from "./hooks/useAuth";
import { ROLES } from "./config/permissions";

// Authentication components
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RoleRoute from "./components/auth/RoleRoute";
import LoginPage from "./components/auth/LoginPage";
import OTPPage from "./components/auth/OTPPage";
import SelectBusinessPage from "./components/auth/SelectBusinessPage";

// Layout
import AppLayout from "./components/layout/AppLayout";

// Business pages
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

    // Session restoration loading screen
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

    // Server connection error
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

                {/* Authentication routes */}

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

                {/* Protected business routes */}

                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>

                        {/* Owner and Manager routes */}

                        <Route
                            element={
                                <RoleRoute
                                    allowedRoles={ROLES.MANAGEMENT}
                                />
                            }
                        >
                            <Route
                                path="/"
                                element={<DashboardPage />}
                            />

                            <Route
                                path="/purchases"
                                element={<PurchasesPage />}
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
                        </Route>

                        {/* All authenticated business roles */}

                        <Route
                            element={
                                <RoleRoute
                                    allowedRoles={ROLES.ALL}
                                />
                            }
                        >
                            <Route
                                path="/products"
                                element={<ProductsPage />}
                            />

                            <Route
                                path="/categories"
                                element={<CategoriesPage />}
                            />

                            <Route
                                path="/stock"
                                element={<StockPage />}
                            />

                            <Route
                                path="/sales"
                                element={<SalesPage />}
                            />

                            <Route
                                path="/customers"
                                element={<CustomersPage />}
                            />
                        </Route>

                    </Route>
                </Route>

                {/* Fallback route */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;