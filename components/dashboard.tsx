"use client"

import { useEffect, useState } from "react"
import { useIoTSensors } from "@/hooks/use-iot-sensors"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp, Zap, AlertCircle, CheckCircle } from "lucide-react"

interface DashboardData {
  totalBins: number
  fillPercentage: number
  collectionsToday: number
  wasteClassified: number
  efficiency: number
  alerts: number
  timeSeriesData: Array<{ time: string; fillLevel: number; collections: number }>
  wasteTypeData: Array<{ name: string; value: number }>
  routeData: Array<{ route: string; efficiency: number }>
}

export function Dashboard() {
  const { bins, loading, lastUpdate, getCriticalBins, getAverageMetrics } = useIoTSensors()
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    if (bins.length === 0) return

    const metrics = getAverageMetrics()
    const criticalBins = getCriticalBins()
    const warningBins = bins.filter((b) => b.status === "warning")

    // Generate time series data from current bins
    const timeSeriesData = [
      { time: "00:00", fillLevel: 45, collections: 2 },
      { time: "04:00", fillLevel: 52, collections: 3 },
      { time: "08:00", fillLevel: 68, collections: 8 },
      { time: "12:00", fillLevel: metrics.avgFill, collections: 12 },
      { time: "16:00", fillLevel: metrics.avgFill - 5, collections: 15 },
      { time: "20:00", fillLevel: metrics.avgFill - 10, collections: 18 },
      { time: "24:00", fillLevel: 48, collections: 20 },
    ]

    const wasteTypeData = [
      { name: "Organic", value: 35 },
      { name: "Recyclable", value: 28 },
      { name: "Plastic", value: 22 },
      { name: "Paper", value: 15 },
    ]

    const routeData = [
      { route: "Route A", efficiency: 96 },
      { route: "Route B", efficiency: 92 },
      { route: "Route C", efficiency: 88 },
      { route: "Route D", efficiency: 94 },
    ]

    const dashboardData: DashboardData = {
      totalBins: bins.length,
      fillPercentage: Math.round(metrics.avgFill),
      collectionsToday: 34,
      wasteClassified: 892,
      efficiency: 94,
      alerts: criticalBins.length + warningBins.length,
      timeSeriesData,
      wasteTypeData,
      routeData,
    }

    setData(dashboardData)
  }, [bins, getAverageMetrics, getCriticalBins])

  if (loading) {
    return <div className="text-center py-12">Loading dashboard...</div>
  }

  if (!data) return null

  const COLORS = ["#10b981", "#06b6d4", "#f59e0b", "#ef4444"]

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-200 dark:border-emerald-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-emerald-900 dark:text-emerald-100">Active Bins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{data.totalBins}</div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Avg fill: {data.fillPercentage}%</p>
              </div>
              <Zap className="w-8 h-8 text-emerald-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">Collections Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{data.collectionsToday}</div>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">+12% from yesterday</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 border-purple-200 dark:border-purple-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-purple-900 dark:text-purple-100">Waste Classified</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{data.wasteClassified}</div>
                <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">AI accuracy: 98%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 border-orange-200 dark:border-orange-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-orange-900 dark:text-orange-100">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{data.alerts}</div>
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Requires attention</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Fill Level Trends</CardTitle>
            <CardDescription>24-hour waste bin fill level and collection activity</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" stroke="var(--color-muted-foreground)" />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="fillLevel" stroke="#10b981" strokeWidth={2} name="Fill Level %" />
                <Line type="monotone" dataKey="collections" stroke="#06b6d4" strokeWidth={2} name="Collections" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Waste Distribution</CardTitle>
            <CardDescription>By waste type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.wasteTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name} ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.wasteTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Route Efficiency */}
      <Card>
        <CardHeader>
          <CardTitle>Route Efficiency</CardTitle>
          <CardDescription>Performance metrics for active collection routes</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.routeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="route" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="efficiency" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
