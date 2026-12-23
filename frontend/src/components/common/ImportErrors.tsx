import { X } from "lucide-react";

export interface ImportError {
  row: number;
  error: string;
}

export default function ImportErrors({ errors, onDismiss }: { errors: ImportError[]; onDismiss: () => void }) {
  if (errors.length === 0) return null;
  return (
    <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-700 dark:text-red-400">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">{errors.length} row(s) were not imported:</p>
        <button type="button" onClick={onDismiss} aria-label="Dismiss import errors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <ul className="mt-2 max-h-48 overflow-y-auto space-y-1">
        {errors.map((e) => (
          <li key={e.row}>Row {e.row}: {e.error}</li>
        ))}
      </ul>
    </div>
  );
}
