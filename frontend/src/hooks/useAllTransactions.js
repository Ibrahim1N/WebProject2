import { getTransactions } from '../api/transactions.js'
import { useApi } from './useApi.js'

// the numbers have to include everything, so this loads every page, not just the first
export function useAllTransactions(userId) {
  return useApi(
    async (signal) => {
      const rows = []
      let page = 1
      let hasNextPage = true
      while (hasNextPage) {
        const { data, pagination } = await getTransactions(userId, { role: 'all', page, limit: 100 }, { signal })
        rows.push(...data)
        hasNextPage = pagination.hasNextPage
        page += 1
      }
      return rows
    },
    [userId],
  )
}
