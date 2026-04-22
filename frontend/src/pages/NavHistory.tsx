import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import NavChart from '../components/NavChart'

interface NavRecord {
  date: string
  nav: number
  schemeCode: number
}

export default function NavHistory() {
  const { schemeCode } = useParams<{ schemeCode: string }>()

  const { data: navData, isLoading, error } = useQuery({
    queryKey: ['nav-history', schemeCode],
    queryFn: async () => {
      const response = await axios.get(`/api/v1/nav/${schemeCode}`)
      return response.data.records as NavRecord[]
    },
    enabled: !!schemeCode
  })

  const { data: latestNav } = useQuery({
    queryKey: ['latest-nav', schemeCode],
    queryFn: async () => {
      const response = await axios.get(`/api/v1/nav/${schemeCode}/latest`)
      return response.data.data
    },
    enabled: !!schemeCode
  })

  if (!schemeCode) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Invalid scheme code</p>
        <Link to="/" className="text-indigo-600 hover:text-indigo-500">
          Go back to dashboard
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading NAV history...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Error loading NAV data</div>
        <Link to="/" className="text-indigo-600 hover:text-indigo-500">
          Go back to dashboard
        </Link>
      </div>
    )
  }

  const chartData = navData ? [{
    schemeCode: parseInt(schemeCode),
    schemeName: `Scheme ${schemeCode}`,
    data: navData
  }] : []

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <nav className="flex mb-4" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-4">
            <li>
              <Link to="/" className="text-gray-400 hover:text-gray-500">
                Dashboard
              </Link>
            </li>
            <li>
              <svg className="flex-shrink-0 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </li>
            <li>
              <span className="text-gray-500">Scheme {schemeCode}</span>
            </li>
          </ol>
        </nav>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Scheme {schemeCode}</h1>
            <p className="mt-2 text-gray-600">NAV History and Performance</p>
          </div>

          {latestNav && (
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-500">Latest NAV</div>
              <div className="text-2xl font-bold text-gray-900">₹{latestNav.nav}</div>
              <div className="text-sm text-gray-500">
                {new Date(latestNav.date).toLocaleDateString()}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NAV Chart */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">NAV History</h2>
        {navData && navData.length > 0 ? (
          <NavChart data={chartData} />
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">No NAV data available for this scheme.</p>
          </div>
        )}
      </div>

      {/* Data Table */}
      {navData && navData.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Historical Data</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NAV
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {navData.slice(-20).reverse().map((record, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{record.nav}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {navData.length > 20 && (
            <div className="px-6 py-4 bg-gray-50 text-center">
              <p className="text-sm text-gray-500">
                Showing last 20 records of {navData.length} total
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}