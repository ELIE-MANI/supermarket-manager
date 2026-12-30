import type { ReactNode } from "react";

interface CardProps {
    children: ReactNode;
    className?: string;
}

function Card({
    children,
    className = "",
}: CardProps) {
    return (
        <div
            className={`min-w-0 rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4 lg:p-5 ${className}`}
        >
            {children}
        </div>
    );
}

export default Card;