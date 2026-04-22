import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import SchemeCard from '../components/SchemeCard'

interface Scheme {
  schemeCode: number
  name: string
}

export default function SchemeSelector() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSchemes, setSelectedSchemes] = useState<number[]>([])

  const { data: schemes, isLoading } = useQuery({
    queryKey: ['schemes'],
    queryFn: async () => {
      const response = await axios.get('/api/v1/seed/schemes/list')
      return response.data.schemes as Scheme[]
    }
  })

  const filteredSchemes = schemes?.filter(scheme =>
    scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scheme.schemeCode.toString().includes(searchTerm)
  )

  const toggleScheme = (schemeCode: number) => {
    setSelectedSchemes(prev =>
      prev.includes(schemeCode)
        ? prev.filter(code => code !== schemeCode)
        : [...prev, schemeCode]
    )
  }

  const clearSelection = () => {
    setSelectedSchemes([])
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Scheme Selector</h1>
        <p className="mt-2 text-gray-600">
          Browse and select mutual fund schemes to analyze their performance.
        </p>
      </div>

      {/* Search and Controls */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search schemes by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={clearSelection}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Clear Selection ({selectedSchemes.length})
            </button>
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Selected Schemes Summary */}
      {selectedSchemes.length > 0 && (
        <div className="bg-indigo-50 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-indigo-800 mb-2">
            Selected Schemes ({selectedSchemes.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {selectedSchemes.map(code => {
              const scheme = schemes?.find(s => s.schemeCode === code)
              return (
                <span
                  key={code}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                >
                  {scheme?.name || code}
                  <button
                    onClick={() => toggleScheme(code)}
                    className="ml-1 inline-flex items-center p-0.5 rounded-full text-indigo-400 hover:bg-indigo-200 hover:text-indigo-500"
                  >
                    <span className="sr-only">Remove</span>
                    ×
                  </button>
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Schemes Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading schemes...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSchemes?.map((scheme) => (
            <SchemeCard
              key={scheme.schemeCode}
              scheme={scheme}
              isSelected={selectedSchemes.includes(scheme.schemeCode)}
              onToggle={() => toggleScheme(scheme.schemeCode)}
              showDetails={true}
            />
          ))}
        </div>
      )}

      {filteredSchemes?.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-600">No schemes found matching your search.</p>
        </div>
      )}
    </div>
  )
}