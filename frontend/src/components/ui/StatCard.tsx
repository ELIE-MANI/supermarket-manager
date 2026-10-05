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
            <div className="flex items-start justify-between">
                <div className="min-w-0">
                    <p className="text-sm text-gray-500">
                        {title}
                    </p>

                    <p className="mt-2 truncate text-2xl font-bold text-gray-900">
                        {value}
                    </p>

                    {description && (
                        <p className="mt-1 text-xs text-gray-500">
                            {description}
                        </p>
                    )}
                </div>

                <div className="rounded-lg bg-gray-100 p-2">
                    <Icon
                        size={20}
                        className="text-gray-600"
                    />
                </div>
            </div>
        </Card>
    );
}

export default StatCard;