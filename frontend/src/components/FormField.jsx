// A label, its input and the error under it. `as` can be input, select or textarea.
function FormField({ as: Input = 'input', label, name, error, children, ...inputProps }) {
  const errorId = `${name}-error`

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <Input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      >
        {children}
      </Input>
      {error && (
        <p id={errorId} className="form-error">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField
