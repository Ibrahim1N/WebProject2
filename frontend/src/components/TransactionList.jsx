import { Link } from 'react-router-dom'
import { useUser } from '../hooks/useUser.js'
import { formatDate } from '../utils/dates.js'
import { formatMoney } from '../utils/money.js'
import TransactionStatus from './TransactionStatus.jsx'

// heading keeps the heading levels in order on pages that have their own h2
function TransactionList({ transactions, heading: Heading = 'h2' }) {
  const { users, userId } = useUser()
  const nameOf = (id) => users.find((user) => user.id === id)?.name ?? 'Unknown user'

  return (
    <ul className="transactions">
      {transactions.map((transaction) => {
        const { id, consumerId, providerId, quantity, totalPrice, requestDetails, listingSnapshot } = transaction
        return (
          <li key={id} className="transaction">
            <div>
              <Heading>
                <Link to={`/transactions/${id}`}>{listingSnapshot.title}</Link>
              </Heading>
              <p>{providerId === userId ? `Requested by ${nameOf(consumerId)}` : `From ${nameOf(providerId)}`}</p>
              <p>
                {formatDate(requestDetails.startDate)} – {formatDate(requestDetails.endDate)} · Quantity: {quantity} ·{' '}
                {formatMoney(totalPrice)}
              </p>
            </div>
            <TransactionStatus transaction={transaction} />
          </li>
        )
      })}
    </ul>
  )
}

export default TransactionList
