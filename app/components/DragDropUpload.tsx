import { JSX, useMemo, useRef, useState } from "react";
import { fileMatchesAccept, normalizeAccept } from "../utils/file-handler";
import { FileUp } from "lucide-react";


interface DragDropUploadProps {
  name: string;
  accept?: string;
  value: File[] | null;
  onChange: (files: File[]) => void;
  placeholder: string;
  uploadIcon?: JSX.Element;
  helperText?: string;
  className?: string;
  multiple?: boolean;
  maxSizeMB?: number;
}

export default function DragDropUpload({
  name,
  accept = ".pdf,.jpg,.png",
  value,
  onChange,
  placeholder,
  helperText,
  uploadIcon = <FileUp size={34} className="text-gold-ink" />,
  className = "",
  multiple = false,
  maxSizeMB = 5,
}: DragDropUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acceptList = useMemo(() => normalizeAccept(accept), [accept]);
  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return;

    const invalid = incoming.find((f) => !fileMatchesAccept(f, acceptList));
    if (invalid) {
      setError(
        `Please upload a valid file. Accepted format(s): ${acceptList.join(", ")}`,
      );
      return;
    }

    const tooLarge = incoming.find((f) => f.size > maxSizeBytes);
    if (tooLarge) {
      const sizeMB = (tooLarge.size / 1024 / 1024).toFixed(1);
      setError(
        `File "${tooLarge.name}" is too large (${sizeMB}MB). Maximum file size is ${maxSizeMB}MB.`,
      );
      return;
    }

    setError(null);

    if (!multiple) {
      onChange([incoming[0]]);
      return;
    }

    const merged = [...(value ?? []), ...incoming];
    const deduped = Array.from(
      new Map(
        merged.map(
          (f) => [`${f.name}-${f.size}-${f.lastModified}`, f] as const,
        ),
      ).values(),
    );

    onChange(deduped);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    addFiles(multiple ? files : files.slice(0, 1));
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files ?? []);
    addFiles(multiple ? files : files.slice(0, 1));
  };

  const removeFile = (idx: number) => {
    const next = (value ?? []).filter((_, i) => i !== idx);
    onChange(next);
  };

  const displayText = ((value?.length ?? 0) > 0)
    ? multiple
      ? `${(value ?? []).length} file(s) selected`
      : value?.[0]?.name
    : placeholder;

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Hidden input */}
      <input
        ref={fileInputRef}
        type="file"
        name={name}
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleInputChange}
      />

      {/* Drop zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center gap-2
          cursor-pointer rounded-xl border-2 border-dashed py-10 sm:py-16 px-4 sm:px-6 text-center transition
          ${isDragging
            ? "border-gold bg-cream"
            : "border-gold/60 bg-cream/40 hover:bg-cream"
          }
        `}
      >
        {value?.length && value?.length > 0 ? <p className="mx-auto w-full max-w-lg wrap-anywhere whitespace-pre-line text-md font-semibold text-forest lg:text-base">
          {displayText}
        </p> : uploadIcon}

        {helperText && <p className="mt-1 text-sm text-ink/70">{helperText}</p>}
      </div>

      {/* Selected file list (only show if multiple, or if you want remove button for single) */}
      {value && value.length > 0 && (
        <div className="rounded-xl border border-gold/35 bg-white p-3 space-y-2">
          {value.map((file, idx) => (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="flex items-center justify-between gap-3"
            >
              <p className="truncate text-sm text-forest">{file.name}</p>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="-my-1 shrink-0 cursor-pointer px-2 py-2 text-xs text-ink hover:text-red-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="-mt-2 text-sm italic text-red-700">{error}</p>}
    </div>
  );
}
