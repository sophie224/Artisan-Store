export default function FormField({
  label,
  name,
  type = "text",
  autoComplete,
  defaultValue,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
  error?: string | string[];
}) {
  const errorId = `${name}-error`;
  const hasError = error !== undefined && error.length > 0;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        required
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className={`mt-2 block w-full rounded-md border bg-white px-4 py-3 text-ink outline-none transition focus:ring-2 focus:ring-accent/30 ${
          hasError ? "border-red-600 focus:border-red-600" : "border-ink/20 focus:border-accent"
        }`}
      />
      {hasError && (
        <div id={errorId} className="mt-2 text-sm text-red-700">
          {Array.isArray(error) ? (
            <>
              <p>Password must:</p>
              <ul className="mt-1 list-inside list-disc">
                {error.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
