/**
 * Card – generic container with optional title + hover-lift
 *
 * Props:
 *  title      – optional heading rendered inside the card
 *  hover      – boolean, adds lift-on-hover animation
 *  className  – extra Tailwind classes for the wrapper
 *  children   – card body content
 */
export default function Card({ title, hover = false, className = "", children }) {
  return (
    <div
      className={`
        bg-white border border-gray-200 rounded-lg p-5 shadow-sm
        ${hover ? "hover-lift cursor-default" : ""}
        ${className}
      `}
    >
      {title && (
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      )}
      {children}
    </div>
  );
}
