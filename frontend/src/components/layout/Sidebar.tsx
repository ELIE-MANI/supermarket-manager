import { X } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { navigation } from "../../config/navigation";
import { hasPermission } from "../../config/permissions";

interface SidebarProps {
    onClose?: () => void;
}

function Sidebar({ onClose }: SidebarProps) {
    const { session } = useAuth();

    const role = session?.activeBusiness?.role;

    const allowedNavigation = navigation.filter(
        (item) => hasPermission(role, item.roles)
    );

    return (
        <aside
            className={`flex flex-col border-r border-gray-200 bg-white ${
                onClose
                    ? "h-full w-full"
                    : "sticky top-0 h-dvh w-64"
            }`}
        >
            {/* Brand */}
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-5 py-5">

                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-gray-900">
                        Supermarket
                    </h1>

                    <p className="mt-1 text-xs text-gray-500">
                        Manager
                    </p>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close navigation menu"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100"
                    >
                        <X size={22} />
                    </button>
                )}

            </div>

            {/* Navigation */}
            <nav
                aria-label="Main navigation"
                className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3 sm:p-4"
            >
                {allowedNavigation.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex min-h-11 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                }`
                            }
                        >
                            <Icon
                                size={19}
                                className="shrink-0"
                            />

                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Active business */}
            <div className="shrink-0 border-t border-gray-200 px-5 py-4">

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