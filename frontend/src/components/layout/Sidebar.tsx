import { NavLink } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import { navigation } from "../../config/navigation";

import {
    hasPermission,
} from "../../config/permissions";

function Sidebar() {
    const { session } = useAuth();

    const role = session?.activeBusiness?.role;

    const allowedNavigation = navigation.filter(
        (item) => hasPermission(role, item.roles)
    );

    return (
        <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-6 py-5">
                <h1 className="text-xl font-bold text-gray-900">
                    Supermarket
                </h1>

                <p className="mt-1 text-xs text-gray-500">
                    Manager
                </p>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                {allowedNavigation.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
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

            <div className="border-t border-gray-200 px-6 py-4">
                <p className="truncate text-sm font-medium text-gray-900">
                    {session?.activeBusiness?.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                    {role}
                </p>
            </div>
        </aside>
    );
}

export default Sidebar;