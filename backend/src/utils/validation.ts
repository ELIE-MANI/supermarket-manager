export function isValidDateString(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return false;
    }

    const [year, month, day] = value
        .split("-")
        .map(Number);

    return (
        date.getFullYear() === year &&
        date.getMonth() + 1 === month &&
        date.getDate() === day
    );
}

export function isValidUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value
    );
}

export function validateReportDateRange(
    startDate: string,
    endDate: string
): void {
    if (!startDate || !endDate) {
        throw new Error(
            "startDate and endDate are required"
        );
    }

    if (
        !isValidDateString(startDate) ||
        !isValidDateString(endDate)
    ) {
        throw new Error(
            "startDate and endDate must be valid dates in YYYY-MM-DD format"
        );
    }

    if (startDate > endDate) {
        throw new Error(
            "startDate cannot be after endDate"
        );
    }
}