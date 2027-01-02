import type { ReactNode } from "react";
import { MobileRecord, RecordField } from "../../components/ui/MobileRecord";

interface ReportColumn<Row> {
    label: string;
    render: (row: Row) => ReactNode;
    wrap?: boolean;
}

interface ReportRecordsProps<Row> {
    title: string;
    rows: Row[];
    rowKey: (row: Row) => string;
    columns: [ReportColumn<Row>, ...ReportColumn<Row>[]];
    wide?: boolean;
}

// Use the same labels and formatted values in both layouts.
export default function ReportRecords<Row>({
    title,
    rows,
    rowKey,
    columns,
    wide = false,
}: ReportRecordsProps<Row>) {
    const [heading, ...fields] = columns;

    return (
        <>
            <div className={`grid gap-3 p-3 sm:grid-cols-2 ${wide ? "lg:hidden" : "md:hidden"}`}>
                {rows.map((row) => (
                    <MobileRecord key={rowKey(row)}>
                        <h4 className="wrap-anywhere text-sm font-semibold text-slate-900">
                            {heading.render(row)}
                        </h4>
                        <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
                            {fields.map((field) => (
                                <RecordField
                                    key={field.label}
                                    label={field.label}
                                    value={field.render(row)}
                                />
                            ))}
                        </dl>
                    </MobileRecord>
                ))}
            </div>

            <div
                role="region"
                aria-label={title}
                tabIndex={0}
                className={`hidden min-w-0 overflow-x-auto ${wide ? "lg:block" : "md:block"}`}
            >
                <table className="w-full text-left text-sm tabular-nums">
                    <thead className="bg-slate-50 text-slate-500">
                        <tr>
                            {columns.map(({ label }) => (
                                <th key={label} scope="col" className="whitespace-nowrap px-3 py-3 font-medium">
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rows.map((row) => (
                            <tr key={rowKey(row)} className="hover:bg-slate-50">
                                {columns.map(({ label, render, wrap }) => (
                                    <td
                                        key={label}
                                        className={`px-3 py-4 first:font-medium ${wrap ? "min-w-28 wrap-anywhere" : "whitespace-nowrap"}`}
                                    >
                                        {render(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
