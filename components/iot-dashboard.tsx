"use client"

import { useIoTSensors } from "@/hooks/use-iot-sensors"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Wifi, TrendingUp, Thermometer } from "lucide-react"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export function IoTDashboard() {
  const { bins, loading, lastUpdate, getPrioritizedBins, getCriticalBins, getAverageMetrics } = useIoTSensors()

  if (loading) {
    return <div className="text-center py-12">Loading IoT sensor data...</div>
  }

  const metrics = getAverageMetrics()
  const criticalBins = getCriticalBins()
  const prioritizedBins = getPrioritizedBins()

  // Prepare chart data
  const fillLevelData = prioritizedBins.map((bin) => ({
    name: bin.location.substring(0, 10),
    fill: bin.fillLevel,
    status: bin.status,
  }))

  const temperatureData = bins.map((bin) => ({
    name: bin.location.substring(0, 10),
    temp: bin.temperature,
  }))

  return (
    <div className="space-y-6">
      {/* Real-time Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Wifi className="w-4 h-4" />
              Active Sensors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{bins.length * 5}</div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{bins.length} bins × 5 sensors</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Avg Fill Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{metrics.avgFill}%</div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Last update: {lastUpdate.toLocaleTimeString()}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Critical Bins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{criticalBins.length}</div>
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Require immediate collection</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Thermometer className="w-4 h-4" />
              Avg Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{metrics.avgTemp}°C</div>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">Across all bins</p>
          </CardContent>
        </Card>
      </div>

      {/* Fill Level Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Fill Levels</CardTitle>
          <CardDescription>Current fill percentage for all waste bins</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fillLevelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="fill" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Temperature Monitoring */}
      <Card>
        <CardHeader>
          <CardTitle>Temperature Monitoring</CardTitle>
          <CardDescription>Real-time temperature readings from all sensors</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={temperatureData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                }}
              />
              <Line type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Critical Alerts */}
      {criticalBins.length > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="text-red-600 dark:text-red-400">Critical Alerts</CardTitle>
            <CardDescription>Bins requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalBins.map((bin) => (
                <div
                  key={bin.id}
                  className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800"
                >
                  <div>
                    <p className="font-semibold text-red-900 dark:text-red-100">{bin.location}</p>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      Fill: {bin.fillLevel}% | Temp: {bin.temperature}°C
                    </p>
                  </div>
                  <Badge className="bg-red-600 text-white">CRITICAL</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
