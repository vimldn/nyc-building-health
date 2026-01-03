'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface BuildingData {
  building: {
    address: string
    borough: string
    zipcode: string
    yearBuilt: string
    units: string
    floors: string
    buildingClass: string
    ownerName: string
  } | null
  score: {
    value: number
    grade: string
    gradeColor: string
  }
  redFlags: string[]
  violations: {
    total: number
    open: number
    classC: number
    classB: number
    classA: number
    categories: Record<string, number>
    recent: Array<{
      id: string
      date: string
      class: string
      description: string
      status: string
    }>
  }
  complaints: {
    total: number
    recentYear: number
    recent: Array<{
      id: string
      date: string
      type: string
      status: string
    }>
  }
  landlord: {
    name: string
    registrationId: string
  }
  dob: {
    violations: number
    complaints: number
  }
}

export default function BuildingPage() {
  const params = useParams()
  const bbl = params.bbl as string
  
  const [data, setData] = useState<BuildingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/building?bbl=${bbl}`)
        const json = await res.json()
        
        if (json.error) {
          setError(json.error)
        } else {
          setData(json)
        }
      } catch (err) {
        setError('Failed to load building data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [bbl])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading building data...</p>
          <p className="text-gray-400 text-sm mt-2">Checking violations, complaints, and more...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 text-xl mb-4">{error || 'Building not found'}</p>
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to search
          </Link>
        </div>
      </div>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100 border-green-200'
    if (score >= 80) return 'text-green-500 bg-green-50 border-green-100'
    if (score >= 70) return 'text-yellow-600 bg-yellow-100 border-yellow-200'
    if (score >= 60) return 'text-orange-600 bg-orange-100 border-orange-200'
    return 'text-red-600 bg-red-100 border-red-200'
  }

  const getClassBadge = (cls: string) => {
    switch (cls) {
      case 'C':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'B':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'A':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link href="/" className="text-blue-600 hover:underline text-sm">
            ← Back to search
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Building Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {data.building?.address || 'Unknown Address'}
              </h1>
              <p className="text-gray-600 text-lg">
                {data.building?.borough}, NY {data.building?.zipcode}
              </p>
              <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                {data.building?.yearBuilt && (
                  <span>Built {data.building.yearBuilt}</span>
                )}
                {data.building?.units && (
                  <span>{data.building.units} units</span>
                )}
                {data.building?.floors && (
                  <span>{data.building.floors} floors</span>
                )}
              </div>
            </div>

            {/* Score Circle */}
            <div className={`flex-shrink-0 w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center ${getScoreColor(data.score.value)}`}>
              <span className="text-4xl font-bold">{data.score.value}</span>
              <span className="text-sm font-medium">Health Score</span>
            </div>
          </div>
        </div>

        {/* Red Flags */}
        {data.redFlags.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-red-800 mb-3 flex items-center gap-2">
              ⚠️ Red Flags
            </h2>
            <ul className="space-y-2">
              {data.redFlags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2 text-red-700">
                  <span className="text-red-500">•</span>
                  {flag}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
            <div className="text-3xl font-bold text-gray-900">{data.violations.open}</div>
            <div className="text-sm text-gray-500">Open Violations</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
            <div className="text-3xl font-bold text-red-600">{data.violations.classC}</div>
            <div className="text-sm text-gray-500">Class C (Critical)</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
            <div className="text-3xl font-bold text-gray-900">{data.complaints.recentYear}</div>
            <div className="text-sm text-gray-500">Complaints (Past Year)</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
            <div className="text-3xl font-bold text-gray-900">{data.violations.total}</div>
            <div className="text-sm text-gray-500">Total Violations</div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Violations by Category */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Violations by Category</h2>
            {Object.keys(data.violations.categories).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(data.violations.categories)
                  .sort(([, a], [, b]) => b - a)
                  .map(([category, count]) => (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-gray-700">{category}</span>
                      <span className="bg-gray-100 px-3 py-1 rounded-full text-sm font-medium">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-gray-500">No open violations categorized</p>
            )}
          </div>

          {/* Landlord Info */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Landlord / Owner</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-gray-500">Owner Name</span>
                <p className="text-gray-900 font-medium">{data.landlord.name}</p>
              </div>
              {data.landlord.registrationId && (
                <div>
                  <span className="text-sm text-gray-500">HPD Registration ID</span>
                  <p className="text-gray-900">{data.landlord.registrationId}</p>
                </div>
              )}
              <div className="pt-2">
                <a
                  href={`https://whoownswhat.justfix.org/bbl/${bbl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm"
                >
                  View owner's full portfolio →
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Violations */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mt-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Open Violations</h2>
          {data.violations.recent.length > 0 ? (
            <div className="space-y-3">
              {data.violations.recent.map((v) => (
                <div key={v.id} className="border-b pb-3 last:border-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold border ${getClassBadge(v.class)}`}>
                      Class {v.class}
                    </span>
                    <div className="flex-1">
                      <p className="text-gray-800 text-sm">{v.description}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        {new Date(v.date).toLocaleDateString()} • {v.status}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recent violations found</p>
          )}
        </div>

        {/* Recent Complaints */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mt-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Complaints</h2>
          {data.complaints.recent.length > 0 ? (
            <div className="space-y-3">
              {data.complaints.recent.map((c) => (
                <div key={c.id} className="flex justify-between items-center border-b pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-gray-800">{c.type}</p>
                    <p className="text-gray-400 text-sm">
                      {new Date(c.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    c.status === 'CLOSE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recent complaints found</p>
          )}
        </div>

        {/* Data Sources */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Data from NYC HPD, DOB, and Open Data. Last updated in real-time.</p>
          <p className="mt-1">
            BBL: {bbl} •{' '}
            <a
              href={`https://hpdonline.nyc.gov/hpdonline/building/${bbl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              View on HPD
            </a>
          </p>
        </div>
      </main>
    </div>
  )
}
