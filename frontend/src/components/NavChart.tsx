import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface NavRecord {
  date: string
  nav: number
  schemeCode: number
}

interface ChartData {
  schemeCode: number
  schemeName: string
  data: NavRecord[]
}

interface NavChartProps {
  data: ChartData[]
}

export default function NavChart({ data }: NavChartProps) {
  // Transform data for the chart
  const chartData = data.length > 0 ? data[0].data.map((record, index) => {
    const entry: any = {
      date: new Date(record.date).toLocaleDateString(),
      [data[0].schemeName]: record.nav
    }

    // Add other schemes if multiple are selected
    for (let i = 1; i < data.length; i++) {
      const otherRecord = data[i].data[index]
      if (otherRecord && new Date(otherRecord.date).toLocaleDateString() === entry.date) {
        entry[data[i].schemeName] = otherRecord.nav
      }
    }

    return entry
  }) : []

  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00']

  return (
    <div className="w-full h-96">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            domain={['dataMin - 5', 'dataMax + 5']}
          />
          <Tooltip
            formatter={(value: number) => [`₹${value.toFixed(2)}`, 'NAV']}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Legend />
          {data.map((scheme, index) => (
            <Line
              key={scheme.schemeCode}
              type="monotone"
              dataKey={scheme.schemeName}
              stroke={colors[index % colors.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}