import { toAznInput, toQepik } from './money.js'

export const CONDITIONS = ['new', 'excellent', 'good', 'fair', 'poor']

const isWholeNumber = (text) => /^\d{1,6}$/.test(text.trim()) && Number(text) >= 1

export function emptyValues(user) {
  return {
    title: '',
    description: '',
    categoryId: '',
    priceType: '', // '' until they choose, so nobody lends something for free by accident
    price: '',
    quantity: '1',
    condition: '',
    maxRentalDays: '7',
    collectionLocation: user.attributes?.collectionLocation ?? '',
    restrictions: '',
  }
}

export function valuesFromListing(listing) {
  return {
    title: listing.title,
    description: listing.description,
    categoryId: listing.categoryId,
    priceType: listing.price === 0 ? 'free' : 'paid',
    price: listing.price === 0 ? '' : toAznInput(listing.price),
    quantity: String(listing.quantity),
    condition: listing.attributes.condition,
    maxRentalDays: String(listing.attributes.maxRentalDays),
    collectionLocation: listing.attributes.collectionLocation,
    restrictions: listing.attributes.restrictions ?? '',
  }
}

// returns { fieldName: message }, empty when everything is fine
export function validateListing(values) {
  const errors = {}
  const title = values.title.trim()

  if (title.length < 3 || title.length > 120) errors.title = 'Use between 3 and 120 characters.'
  if (!values.description.trim()) errors.description = 'Describe the item.'
  if (!values.categoryId) errors.categoryId = 'Choose a category.'
  if (!values.priceType) errors.priceType = 'Choose free or paid.'
  if (values.priceType === 'paid') {
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(values.price.trim())) errors.price = 'Enter a price like 5 or 5.50.'
    else if (toQepik(values.price) === 0) errors.price = 'For a price of 0, choose Free.'
  }
  if (!isWholeNumber(values.quantity)) errors.quantity = 'Enter a whole number, 1 or more.'
  if (!values.condition) errors.condition = 'Choose the condition.'
  if (!isWholeNumber(values.maxRentalDays)) errors.maxRentalDays = 'Enter a whole number, 1 or more.'
  if (!values.collectionLocation.trim()) errors.collectionLocation = 'Say where to collect the item.'

  return errors
}

// form text -> what the API expects
export function toListingData(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    categoryId: values.categoryId,
    price: values.priceType === 'free' ? 0 : toQepik(values.price),
    quantity: Number(values.quantity),
    attributes: {
      condition: values.condition,
      maxRentalDays: Number(values.maxRentalDays),
      collectionLocation: values.collectionLocation.trim(),
      restrictions: values.restrictions.trim() || null,
    },
  }
}
