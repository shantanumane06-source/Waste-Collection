/**
 * FormInput – labelled form field
 *
 * Props:
 *  label       – field label text
 *  type        – "text" | "email" | "tel" | "password" | "date" | "time" | "select" | "textarea"
 *  options     – array of strings (only for type="select")
 *  rows        – number of rows (only for type="textarea", default 3)
 *  placeholder – placeholder text
 *  value       – controlled value
 *  onChange    – change handler
 *  min         – min attribute (for date/time inputs)
 *  required    – html required attribute
 *  className   – extra classes on the wrapper div
 */
export default function FormInput({
  label,
  type = "text",
  options = [],
  rows = 3,
  placeholder = "",
  value,
  onChange,
  min,
  required = false,
  className = "",
}) {
  const baseInput = `
    w-full px-3 py-2 border-[1.5px] border-gray-200 rounded-[9px]
    text-sm font-sans text-gray-900 bg-gray-50
    focus:outline-none focus:border-emerald-500 focus:bg-white
    transition-colors duration-150
  `;

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}

      {type === "select" ? (
        <select
          value={value}
          onChange={onChange}
          required={required}
          className={baseInput}
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className={`${baseInput} resize-none`}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          min={min}
          required={required}
          className={baseInput}
        />
      )}
    </div>
  );
}
