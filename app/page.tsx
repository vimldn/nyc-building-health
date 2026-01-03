'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!address.trim()) return

    setLoading(true)
    setError('')

    try {
      // Call our API to look up the address
      const res = await fetch(`/api/lookup?address=${encodeURIComponent(address)}`)
      const data = await res.json()

      if (data.error) {
        setError(data.error)
        setLoading(false)
        return
      }

      if (data.bbl) {
        router.push(`/building/${data.bbl}`)
      } else {
        setError('Could not find that address. Try including the borough (e.g., "123 Main St, Brooklyn")')
        setLoading(false)
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            NYC Building Health Check
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8">
            Know before you sign. Check any NYC building's violations, complaints, and landlord history.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex flex-col md:flex-row gap-3">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter a NYC address (e.g., 350 5th Ave, Manhattan)"
                className="flex-1 px-6 py-4 rounded-lg text-gray-900 text-lg placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-blue-300"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-4 bg-orange-500 hover:bg-orange-600 rounded-lg font-bold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Searching...' : 'Check Building'}
              </button>
            </div>
            {error && (
              <p className="mt-4 text-orange-200 bg-orange-900/30 px-4 py-2 rounded-lg">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* What We Check Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
          What We Check
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">🔥</div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Heat & Hot Water</h3>
            <p className="text-gray-600">
              Class C violations for no heat or hot water - the #1 complaint in NYC rentals.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">🐀</div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Pests & Rodents</h3>
            <p className="text-gray-600">
              Rat inspections, roach complaints, and bedbug history from city records.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Safety Violations</h3>
            <p className="text-gray-600">
              Lead paint, fire safety, structural issues, and elevator problems.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">📋</div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Complaint History</h3>
            <p className="text-gray-600">
              All 311 and HPD complaints filed by tenants over the years.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">👤</div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Landlord Info</h3>
            <p className="text-gray-600">
              Who owns the building and their track record across all properties.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">⚖️</div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Legal History</h3>
            <p className="text-gray-600">
              Housing court cases, eviction rates, and vacate orders.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="mb-2">
            Data from NYC Open Data, HPD, DOB, and other public sources.
          </p>
          <p className="text-sm">
            This tool helps renters research buildings. Always verify information and consult professionals for legal advice.
          </p>
        </div>
      </footer>
    </main>
  )
}
