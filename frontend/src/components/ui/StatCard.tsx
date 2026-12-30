import type { LucideIcon } from "lucide-react";

import Card from "./Card";

interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    description?: string;
}

function StatCard({
    title,
    value,
    icon: Icon,
    description,
}: StatCardProps) {
    return (
        <Card>
            <div className="flex min-w-0 items-start justify-between gap-2">

                <div className="min-w-0 flex-1">

                    <p className="text-xs text-gray-500 sm:text-sm">
                        {title}
                    </p>

                    <p className="mt-2 wrap-anywhere text-lg font-bold tabular-nums text-gray-900 sm:text-xl lg:text-2xl">
                        {value}
                    </p>

                    {description && (
                        <p className="mt-1 wrap-break-word text-xs text-gray-500">
                            {description}
                        </p>
                    )}

                </div>

                <div className="shrink-0 rounded-lg bg-gray-100 p-1.5 sm:p-2">

                    <Icon
                        className="h-4 w-4 text-gray-600 sm:h-5 sm:w-5"
                    />

                </div>
            </div>
        </Card>
    );
}

export default StatCard;