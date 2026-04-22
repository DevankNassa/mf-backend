import { Link } from 'react-router-dom'

interface Scheme {
  schemeCode: number
  name: string
}

interface SchemeCardProps {
  scheme: Scheme
  isSelected: boolean
  onToggle: () => void
  showDetails?: boolean
}

export default function SchemeCard({ scheme, isSelected, onToggle, showDetails = false }: SchemeCardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border-2 transition-all ${
      isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
    }`}>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {scheme.name}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Code: {scheme.schemeCode}
            </p>
          </div>
          <button
            onClick={onToggle}
            className={`ml-3 flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
              isSelected
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'border-gray-300 text-gray-400 hover:border-gray-400'
            }`}
          >
            {isSelected && (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>

        {showDetails && (
          <div className="mt-3 flex items-center justify-between">
            <Link
              to={`/history/${scheme.schemeCode}`}
              className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
            >
              View History →
            </Link>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isSelected ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {isSelected ? 'Selected' : 'Available'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}