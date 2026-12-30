import { Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AppLayout() {
    const { session } = useAuth();

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />

            <div className="flex min-w-0 flex-1 flex-col">
                <Topbar />

                <main
                    key={session?.activeBusiness?.id}
                    className="flex-1 overflow-auto p-6"
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AppLayout;