import { Link } from 'react-router-dom'
import { useUser } from '../hooks/useUser.js'
import { formatDate } from '../utils/dates.js'
import { formatMoney } from '../utils/money.js'
import TransactionStatus from './TransactionStatus.jsx'

function TransactionList({ transactions }) {
  const { users, userId } = useUser()
  const nameOf = (id) => users.find((user) => user.id === id)?.name ?? 'Unknown user'

  return (
    <ul className="transactions">
      {transactions.map((transaction) => {
        const { id, consumerId, providerId, quantity, totalPrice, requestDetails, listingSnapshot } = transaction
        return (
          <li key={id} className="transaction">
            <div>
              <h2>
                <Link to={`/transactions/${id}`}>{listingSnapshot.title}</Link>
              </h2>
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
