
import {
    Boxes,
    CreditCard,
    FileText,
    LayoutDashboard,
    Package,
    ShoppingCart,
    Tags,
    Truck,
    Users,
    Wallet,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
    {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
    },
    {
        name: "Products",
        path: "/products",
        icon: Boxes,
    },
    {
        name: "Categories",
        path: "/categories",
        icon: Tags,
    },
    {
        name: "Stock",
        path: "/stock",
        icon: Package,
    },
    {
        name: "Sales",
        path: "/sales",
        icon: ShoppingCart,
    },
    {
        name: "Purchases",
        path: "/purchases",
        icon: Truck,
    },
    {
        name: "Customers",
        path: "/customers",
        icon: Users,
    },
    {
        name: "Expenses",
        path: "/expenses",
        icon: Wallet,
    },
    {
        name: "Loans",
        path: "/loans",
        icon: CreditCard,
    },
    {
        name: "Reports",
        path: "/reports",
        icon: FileText,
    },
];

function Sidebar() {
    return (
        <aside className="flex w-64 flex-col border-r border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-5">
                <h1 className="text-xl font-bold text-gray-900">
                    Supermarket
                </h1>

                <p className="mt-1 text-xs text-gray-500">
                    Manager
                </p>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                {navigation.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                }`
                            }
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}

export default Sidebar;