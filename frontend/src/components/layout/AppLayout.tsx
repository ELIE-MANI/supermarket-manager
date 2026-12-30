import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AppLayout() {
    const { session } = useAuth();

    const location = useLocation();

    const drawerRef = useRef<HTMLDialogElement>(null);

    const openSidebar = () => {
        if (!drawerRef.current?.open) {
            drawerRef.current?.showModal();
        }
    };

    const closeSidebar = () => {
        drawerRef.current?.close();
    };

    // Close mobile navigation when changing pages.
    useEffect(() => {
        drawerRef.current?.close();
    }, [location.pathname]);

    // Close the mobile drawer when switching to desktop.
    useEffect(() => {
        const mediaQuery = window.matchMedia(
            "(min-width: 1024px)"
        );

        const handleResize = () => {
            if (mediaQuery.matches) {
                drawerRef.current?.close();
            }
        };

        mediaQuery.addEventListener("change", handleResize);

        return () => {
            mediaQuery.removeEventListener(
                "change",
                handleResize
            );
        };
    }, []);

    return (
        <div className="flex min-h-dvh w-full min-w-0 bg-gray-50">

            {/* Desktop sidebar */}
            <div className="hidden shrink-0 lg:block">
                <Sidebar />
            </div>

            {/* Mobile navigation drawer */}
            <dialog
                ref={drawerRef}
                id="mobile-navigation"
                aria-label="Application navigation"
                className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-0 bg-white p-0 shadow-xl backdrop:bg-black/50"
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeSidebar();
                    }
                }}
            >
                <Sidebar onClose={closeSidebar} />
            </dialog>

            {/* Main application */}
            <div className="flex min-w-0 flex-1 flex-col">

                <Topbar onMenuClick={openSidebar} />

                <main
                    key={session?.activeBusiness?.id}
                    className="min-w-0 flex-1 overflow-x-auto p-3 sm:p-4 lg:p-6"
                >
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

export default AppLayout;