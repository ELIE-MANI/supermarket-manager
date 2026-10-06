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

function App() {
    return (
        <BrowserRouter>
            <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
      </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;