import { useRef, useState } from 'react'
import { errorMessage, fieldErrors } from '../api/client.js'
import { CONDITIONS, toListingData, validateListing } from '../utils/listingForm.js'
import FormField from './FormField.jsx'
import '../styles/forms.css'

// Used for both creating and editing. The page decides what onSave does.
function ListingForm({ initialValues, categories, submitLabel, onSave }) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const busy = useRef(false) // `saving` updates too late to stop a very fast double click
  const [saveError, setSaveError] = useState(null)
  const [serverErrors, setServerErrors] = useState({})

  const errors = validateListing(values)
  // only complain about fields the user has already left (or all of them after Save)
  const errorFor = (name) => (touched[name] && errors[name]) || serverErrors[name]

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    // the server's complaint was about the old value
    setServerErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleBlur(event) {
    const { name } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy.current) return

    setTouched(Object.fromEntries(Object.keys(values).map((name) => [name, true])))
    const firstProblem = Object.keys(values).find((name) => errors[name])
    if (firstProblem) {
      event.currentTarget.querySelector(`[name="${firstProblem}"]`)?.focus()
      return
    }

    busy.current = true
    setSaving(true)
    setSaveError(null)
    setServerErrors({})
    try {
      await onSave(toListingData(values))
    } catch (error) {
      setSaveError(error)
      setServerErrors(fieldErrors(error))
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errorFor(name),
    onChange: handleChange,
    onBlur: handleBlur,
  })

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <FormField label="Title" maxLength={120} {...fieldProps('title')} />
      <FormField as="textarea" rows={4} maxLength={2000} label="Description" {...fieldProps('description')} />

      <FormField as="select" label="Category" {...fieldProps('categoryId')}>
        <option value="">Choose a category</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </FormField>

      <fieldset className="form-field" aria-describedby={errorFor('priceType') ? 'priceType-error' : undefined}>
        <legend>Price</legend>
        {[
          ['free', 'Free'],
          ['paid', 'Paid'],
        ].map(([value, label]) => (
          <label key={value} className="form-choice">
            <input
              type="radio"
              name="priceType"
              value={value}
              checked={values.priceType === value}
              onChange={handleChange}
            />
            {label}
          </label>
        ))}
        {errorFor('priceType') && (
          <p id="priceType-error" className="form-error">
            {errorFor('priceType')}
          </p>
        )}
      </fieldset>

      {values.priceType === 'paid' && (
        <FormField label="Price per day (AZN)" inputMode="decimal" {...fieldProps('price')} />
      )}

      <FormField label="Quantity" inputMode="numeric" {...fieldProps('quantity')} />

      <FormField as="select" label="Condition" {...fieldProps('condition')}>
        <option value="">Choose the condition</option>
        {CONDITIONS.map((condition) => (
          <option key={condition} value={condition}>
            {condition}
          </option>
        ))}
      </FormField>

      <FormField label="Longest rental (days)" inputMode="numeric" {...fieldProps('maxRentalDays')} />
      <FormField label="Where to collect it" maxLength={2000} {...fieldProps('collectionLocation')} />
      <FormField as="textarea" rows={2} maxLength={2000} label="Restrictions (optional)" {...fieldProps('restrictions')} />

      {saveError && (
        <p className="form-error" role="alert">
          {errorMessage(saveError)}
        </p>
      )}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}

export default ListingForm
