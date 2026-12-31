import {
    useEffect,
    useId,
    useRef,
    type ReactNode,
} from "react";

import { X } from "lucide-react";

interface ResponsiveModalProps {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    busy?: boolean;
    size?: "sm" | "md" | "lg" | "xl";
    children: ReactNode;
}

const sizeClasses = {
    sm: "sm:max-w-lg",
    md: "sm:max-w-2xl",
    lg: "sm:max-w-4xl",
    xl: "sm:max-w-5xl",
};

function ResponsiveModal({
    open,
    title,
    description,
    onClose,
    busy = false,
    size = "md",
    children,
}: ResponsiveModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog || !open) {
            return;
        }

        const previousOverflow =
            document.body.style.overflow;

        if (!dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = "hidden";

        return () => {
            if (dialog.open) {
                dialog.close();
            }

            document.body.style.overflow =
                previousOverflow;
        };
    }, [open]);

    if (!open) {
        return null;
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={
                description ? descriptionId : undefined
            }
            onCancel={(event) => {
                event.preventDefault();

                if (!busy) {
                    onClose();
                }
            }}
            className={`fixed inset-0 m-auto h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-white p-0 shadow-xl backdrop:bg-black/40 sm:h-auto sm:max-h-[92dvh] sm:rounded-xl ${sizeClasses[size]}`}
        >
            <div className="flex h-full max-h-dvh min-w-0 flex-col sm:max-h-[92dvh]">

                {/* Header */}
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4">

                    <div className="min-w-0">
                        <h2
                            id={titleId}
                            className="wrap-anywhere text-lg font-semibold text-gray-900"
                        >
                            {title}
                        </h2>

                        {description && (
                            <p
                                id={descriptionId}
                                className="mt-1 text-sm text-gray-500"
                            >
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        aria-label="Close dialog"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>

                </div>

                {children}

            </div>
        </dialog>
    );
}

export default ResponsiveModal;