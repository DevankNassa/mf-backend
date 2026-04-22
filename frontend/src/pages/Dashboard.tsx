import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import NavChart from '../components/NavChart'
import SchemeCard from '../components/SchemeCard'

interface Scheme {
  schemeCode: number
  name: string
}

interface NavRecord {
  date: string
  nav: number
  schemeCode: number
}

export default function Dashboard() {
  const [selectedSchemes, setSelectedSchemes] = useState<number[]>([])

  // Fetch available schemes
  const { data: schemes, isLoading: schemesLoading } = useQuery({
    queryKey: ['schemes'],
    queryFn: async () => {
      const response = await axios.get('/api/v1/seed/schemes/list')
      return response.data.schemes as Scheme[]
    }
  })

  // Fetch NAV data for selected schemes
  const { data: navData, isLoading: navLoading } = useQuery({
    queryKey: ['nav-history', selectedSchemes],
    queryFn: async () => {
      if (selectedSchemes.length === 0) return []

      const promises = selectedSchemes.map(code =>
        axios.get(`/api/v1/nav/${code}`)
      )
      const responses = await Promise.all(promises)

      return responses.map((response, index) => ({
        schemeCode: selectedSchemes[index],
        schemeName: schemes?.find(s => s.schemeCode === selectedSchemes[index])?.name || 'Unknown',
        data: response.data.records as NavRecord[]
      }))
    },
    enabled: selectedSchemes.length > 0 && !!schemes
  })

  const toggleScheme = (schemeCode: number) => {
    setSelectedSchemes(prev =>
      prev.includes(schemeCode)
        ? prev.filter(code => code !== schemeCode)
        : [...prev, schemeCode]
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mutual Fund Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Select mutual fund schemes to view their NAV history and performance.
        </p>
      </div>

      {/* Scheme Selection */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Schemes</h2>
        {schemesLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading schemes...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schemes?.slice(0, 12).map((scheme) => (
              <SchemeCard
                key={scheme.schemeCode}
                scheme={scheme}
                isSelected={selectedSchemes.includes(scheme.schemeCode)}
                onToggle={() => toggleScheme(scheme.schemeCode)}
              />
            ))}
          </div>
        )}
        <div className="mt-4">
          <Link
            to="/schemes"
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            View all schemes →
          </Link>
        </div>
      </div>

      {/* NAV Chart */}
      {selectedSchemes.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            NAV History Comparison
          </h2>
          {navLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading NAV data...</p>
            </div>
          ) : (
            <NavChart data={navData || []} />
          )}
        </div>
      )}

      {selectedSchemes.length === 0 && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">
            Select one or more schemes above to view their NAV history.
          </p>
        </div>
      )}
    </div>
  )
}