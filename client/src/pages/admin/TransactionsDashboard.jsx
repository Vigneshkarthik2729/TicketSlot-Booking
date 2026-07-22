import { useEffect, useState } from 'react'
import { adminApi } from '../../api'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function TransactionsDashboard() {
  const [transactions, setTransactions] = useState([])
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await adminApi.transactions({
          type: type || undefined,
        })
        if (!cancelled) setTransactions(data.transactions || [])
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load transactions')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [type])

  const inflow = transactions
    .filter((t) => ['CREDIT', 'REFUND'].includes(t.type))
    .reduce((s, t) => s + (t.amount?.rupees ?? 0), 0)
  const outflow = transactions
    .filter((t) => t.type === 'DEBIT')
    .reduce((s, t) => s + (t.amount?.rupees ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Transactions</h1>
          <p className="mt-1 text-sm text-ink-500">
            Wallet top-ups, bookings, and refunds.
          </p>
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All types</option>
          <option value="CREDIT">CREDIT</option>
          <option value="DEBIT">DEBIT</option>
          <option value="REFUND">REFUND</option>
          <option value="TRANSFER">TRANSFER</option>
        </select>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Inflow (page)', value: `₹${inflow.toLocaleString('en-IN')}` },
          { label: 'Outflow (page)', value: `₹${outflow.toLocaleString('en-IN')}` },
          {
            label: 'Net (page)',
            value: `₹${(inflow - outflow).toLocaleString('en-IN')}`,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-ink-200 bg-white px-5 py-4"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
              {stat.label}
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-ink-400">Loading…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Balance after</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-ink-50/50">
                    <td className="px-4 py-3 font-medium text-ink-700">
                      {String(tx._id).slice(-6)}
                    </td>
                    <td className="px-4 py-3 text-ink-800">
                      {tx.userId?.name || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={tx.type} />
                    </td>
                    <td
                      className={`px-4 py-3 font-medium ${
                        ['CREDIT', 'REFUND'].includes(tx.type)
                          ? 'text-brand-700'
                          : 'text-ink-800'
                      }`}
                    >
                      {['CREDIT', 'REFUND'].includes(tx.type) ? '+' : '-'}₹
                      {Number(tx.amount?.rupees ?? 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-ink-600">
                      ₹
                      {Number(tx.balanceAfter?.rupees ?? 0).toLocaleString(
                        'en-IN'
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-500">
                      {new Date(tx.createdAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-400">
                      No transactions
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
