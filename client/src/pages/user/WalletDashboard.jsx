import { useEffect, useState } from 'react'
import { walletApi } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function WalletDashboard() {
  const { refreshWallet, walletRupees } = useAuth()
  const [amount, setAmount] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      await refreshWallet()
      const { data } = await walletApi.history(1, 20)
      setTransactions(data.transactions || [])
    } catch (err) {
      setError(err.message || 'Failed to load wallet')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleTopUp = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      await walletApi.add(Number(amount), 'Wallet top-up')
      setAmount('')
      setMessage('Money added successfully')
      await load()
    } catch (err) {
      setError(err.message || 'Top-up failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-ink-900">Wallet</h1>
        <p className="mt-1 text-sm text-ink-500">
          Manage your token balance and payment history.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800">
          {message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl bg-ink-900 p-6 text-white lg:col-span-2">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-brand-500/30 blur-2xl" />
          <p className="text-sm text-ink-300">Available balance</p>
          <p className="mt-2 font-display text-5xl tracking-tight">
            {loading ? '…' : `₹${Number(walletRupees).toLocaleString('en-IN')}`}
          </p>
        </div>

        <form
          onSubmit={handleTopUp}
          className="rounded-2xl border border-ink-200 bg-white p-6"
        >
          <h2 className="text-sm font-semibold text-ink-900">Add tokens</h2>
          <p className="mt-1 text-xs text-ink-500">Amount in rupees</p>
          <input
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount"
            required
            className="mt-4 w-full rounded-lg border border-ink-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {[500, 1000, 2000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className="rounded-md border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-600 transition hover:border-brand-400 hover:text-brand-700"
              >
                ₹{preset}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-4 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {submitting ? 'Adding…' : 'Top up'}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-ink-200 bg-white">
        <div className="border-b border-ink-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-ink-900">Recent activity</h2>
        </div>
        {loading ? (
          <p className="px-6 py-8 text-sm text-ink-400">Loading…</p>
        ) : transactions.length === 0 ? (
          <p className="px-6 py-8 text-sm text-ink-400">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {transactions.map((tx) => {
              const isCredit = ['CREDIT', 'REFUND'].includes(tx.type)
              const rupees = tx.amount?.rupees ?? tx.amount / 100
              return (
                <li
                  key={tx._id}
                  className="flex items-center justify-between px-6 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-800">
                      {tx.description}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-400">
                      {tx.type} ·{' '}
                      {new Date(tx.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <p
                    className={`text-sm font-semibold ${
                      isCredit ? 'text-brand-700' : 'text-ink-800'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹
                    {Number(rupees).toLocaleString('en-IN')}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
