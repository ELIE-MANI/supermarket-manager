import type { ReactNode } from "react";

interface MobileRecordProps {
    children: ReactNode;
    className?: string;
}

interface RecordFieldProps {
    label: string;
    value: ReactNode;
    className?: string;
}

export function MobileRecord({
    children,
    className = "",
}: MobileRecordProps) {
    return (
        <article
            className={`min-w-0 rounded-lg border border-gray-200 bg-white p-3 ${className}`}
        >
            {children}
        </article>
    );
}

export function RecordField({
    label,
    value,
    className = "",
}: RecordFieldProps) {
    return (
        <div className={`min-w-0 ${className}`}>
            <dt className="text-xs text-gray-500">
                {label}
            </dt>

            <dd className="mt-1 wrap-anywhere text-sm font-semibold tabular-nums text-gray-900">
                {value}
            </dd>
        </div>
    );
}