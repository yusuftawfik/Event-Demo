import { useId, type InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/** Bold label above a grey rounded input. Figma: "Team Name field". */
export default function TextField({ label, error, id, className = "", ...rest }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex w-full flex-col items-start gap-2">
      <label htmlFor={inputId} className="text-label font-extrabold text-ink">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`h-14 w-full rounded-card bg-surface px-5 text-field font-bold text-ink shadow-lip outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand ${className}`}
        {...rest}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-bold text-brand">
          {error}
        </p>
      ) : null}
    </div>
  );
}
