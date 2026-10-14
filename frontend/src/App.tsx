import {
    BrowserRouter,
    Route,
    Routes,
} from "react-router-dom";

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
    return (
        <BrowserRouter>
            <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
      </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;