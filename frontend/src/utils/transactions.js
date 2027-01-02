import { errorMessage } from '../api/client.js'
import { formatDate, todayISO } from './dates.js'

export const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'Collected',
  completed: 'Returned',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  cancelled: 'Cancelled',
}

// the same rules as in the backend, so people only see buttons that can work.
// "question" means we ask before doing it, "blocked" says why it can't be done right now
export function transactionActions(transaction, userId, today = todayISO()) {
  const { status, expired, requestDetails } = transaction
  const isProvider = transaction.providerId === userId
  const isConsumer = transaction.consumerId === userId
  const actions = []

  if (status === 'pending' && isProvider) {
    actions.push({
      status: 'confirmed',
      label: 'Accept',
      done: 'You accepted the request.',
      blocked: expired ? "The start date has passed, so this request can't be accepted anymore." : null,
    })
    actions.push({
      status: 'rejected',
      label: 'Reject',
      done: 'You rejected the request.',
      question: 'Reject this request?',
    })
  }
  if (status === 'pending' && isConsumer) {
    actions.push({
      status: 'withdrawn',
      label: 'Withdraw request',
      done: 'You withdrew your request.',
      question: 'Withdraw your request?',
    })
  }
  if (status === 'confirmed' && isProvider) {
    let blocked = null
    if (today < requestDetails.startDate) {
      blocked = `You can mark it as collected from ${formatDate(requestDetails.startDate)}.`
    } else if (today > requestDetails.endDate) {
      blocked = "The rental dates have passed, so it can't be marked as collected."
    }
    actions.push({ status: 'in_progress', label: 'Mark as collected', done: 'Marked as collected.', blocked })
  }
  if (status === 'confirmed' && (isProvider || isConsumer)) {
    actions.push({
      status: 'cancelled',
      label: 'Cancel rental',
      done: 'You cancelled the rental.',
      question: 'Cancel this rental?',
    })
  }
  if (status === 'in_progress' && isProvider) {
    actions.push({ status: 'completed', label: 'Mark as returned', done: 'Marked as returned.' })
  }
  return actions
}

export function statusChangeError(error) {
  switch (error.code) {
    case 'INSUFFICIENT_CAPACITY':
      return `Not enough units are free on these dates anymore. Requested: ${error.details?.requestedQuantity}, free: ${error.details?.availableQuantity}.`
    case 'AVAILABILITY_INACTIVE':
      return 'The item is no longer offered on these dates.'
    case 'AVAILABILITY_EXPIRED':
      return 'The start date has already passed.'
    case 'INVALID_STATUS_TRANSITION':
      return 'This rental has changed in the meantime. You now see the latest version.'
    default:
      return errorMessage(error)
  }
}
