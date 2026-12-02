// src/components/admin/project-form/SubmitBar.tsx
import { Loader2 } from "lucide-react";

const SubmitBar =({
  label,
  pending,
  error,
}: {
  label: string;
  pending: boolean;
  error: string | null;
}) => {
  return (
    <div className="space-y-3">
      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending && <Loader2 size={16} className="animate-spin" />}
        {pending ? "Saving..." : label}
      </button>
    </div>
  );
};

export default SubmitBar;
