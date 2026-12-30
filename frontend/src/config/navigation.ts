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

import { ROLES } from "./permissions";

export const navigation = [
    {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        roles: ROLES.MANAGEMENT,
    },
    {
        name: "Products",
        path: "/products",
        icon: Boxes,
        roles: ROLES.ALL,
    },
    {
        name: "Categories",
        path: "/categories",
        icon: Tags,
        roles: ROLES.ALL,
    },
    {
        name: "Stock",
        path: "/stock",
        icon: Package,
        roles: ROLES.ALL,
    },
    {
        name: "Sales",
        path: "/sales",
        icon: ShoppingCart,
        roles: ROLES.ALL,
    },
    {
        name: "Purchases",
        path: "/purchases",
        icon: Truck,
        roles: ROLES.MANAGEMENT,
    },
    {
        name: "Customers",
        path: "/customers",
        icon: Users,
        roles: ROLES.ALL,
    },
    {
        name: "Expenses",
        path: "/expenses",
        icon: Wallet,
        roles: ROLES.MANAGEMENT,
    },
    {
        name: "Loans",
        path: "/loans",
        icon: CreditCard,
        roles: ROLES.MANAGEMENT,
    },
    {
        name: "Reports",
        path: "/reports",
        icon: FileText,
        roles: ROLES.MANAGEMENT,
    },
];