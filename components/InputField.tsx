interface InputFieldProps {
  id: string;
  name: string;
  type: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  disabled?: boolean;
}

export default function InputField({
  id,
  name,
  type,
  label,
  placeholder,
  required = false,
  autoComplete,
  value,
  onChange,
  error,
  disabled = false
}: InputFieldProps) {
  return (
    <div className="relative">
      <label 
        htmlFor={id} 
        className="block text-sm font-semibold text-gray-700 mb-2"
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-4 py-3.5 rounded-xl border-2 ${
          error 
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200' 
            : 'border-purple-200 focus:border-purple-500 focus:ring-purple-100'
        } bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:border-purple-300`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <div className="flex items-center gap-1 mt-2 text-sm text-red-600 animate-fade-in-up">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p id={`${id}-error`}>{error}</p>
        </div>
      )}
    </div>
  );
}
