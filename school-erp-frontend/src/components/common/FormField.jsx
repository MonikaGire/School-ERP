export default function FormField({ label, error, children, required }) {
  return (
    <div>
      {label && <label className="label">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>}
      {children}
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}
