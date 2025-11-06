"use client"

import { useState, useEffect } from "react"
import { useIoTSensors } from "@/hooks/use-iot-sensors"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line, AreaChart, Area } from "recharts"
import { MapPin, Clock, Zap } from "lucide-react"

interface Route {
  id: string
  name: string
  distance: number
  estimatedTime: number
  bins: number
  efficiency: number
  status: "active" | "completed" | "pending"
  binIds: string[]
}

interface OptimizationData {
  routes: Route[]
  timeData: Array<{ time: string; distance: number; efficiency: number }>
}

export function RouteOptimizer() {
  const { bins, loading } = useIoTSensors()
  const [data, setData] = useState<OptimizationData | null>(null)

  useEffect(() => {
    if (bins.length === 0) return

    const criticalBins = bins.filter((b) => b.status === "critical")
    const warningBins = bins.filter((b) => b.status === "warning")
    const normalBins = bins.filter((b) => b.status === "normal")

    // Create optimized routes based on bin status and location
    const routes: Route[] = [
      {
        id: "1",
        name: "Critical Priority Route",
        distance: criticalBins.length * 3.5,
        estimatedTime: criticalBins.length * 12,
        bins: criticalBins.length,
        efficiency: 98,
        status: "active",
        binIds: criticalBins.map((b) => b.id),
      },
      {
        id: "2",
        name: "Warning Priority Route",
        distance: warningBins.length * 3.2,
        estimatedTime: warningBins.length * 11,
        bins: warningBins.length,
        efficiency: 94,
        status: "active",
        binIds: warningBins.map((b) => b.id),
      },
      {
        id: "3",
        name: "Standard Collection Route",
        distance: normalBins.length * 2.8,
        estimatedTime: normalBins.length * 10,
        bins: normalBins.length,
        efficiency: 90,
        status: "pending",
        binIds: normalBins.map((b) => b.id),
      },
    ]

    const timeData = [
      { time: "08:00", distance: 0, efficiency: 0 },
      { time: "10:00", distance: routes[0].distance * 0.3, efficiency: 96 },
      { time: "12:00", distance: routes[0].distance * 0.6, efficiency: 94 },
      { time: "14:00", distance: routes[0].distance + routes[1].distance * 0.4, efficiency: 93 },
      { time: "16:00", distance: routes[0].distance + routes[1].distance, efficiency: 92 },
    ]

    setData({
      routes,
      timeData,
    })
  }, [bins])

  if (loading) {
    return <div className="text-center py-12">Loading route optimization...</div>
  }

  if (!data) return null

  const statusColors = {
    active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
    completed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100",
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  }

  const totalDistance = data.routes.reduce((sum, r) => sum + r.distance, 0)
  const totalTime = data.routes.reduce((sum, r) => sum + r.estimatedTime, 0)
  const avgEfficiency = Math.round(data.routes.reduce((sum, r) => sum + r.efficiency, 0) / data.routes.length)

  return (
    <div className="space-y-6">
      {/* Route Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Total Distance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              {totalDistance.toFixed(1)} km
            </div>
            <p className="text-xs text-muted-foreground mt-1">Across all routes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Total Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalTime} min</div>
            <p className="text-xs text-muted-foreground mt-1">Estimated completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Avg Efficiency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{avgEfficiency}%</div>
            <p className="text-xs text-muted-foreground mt-1">Route optimization score</p>
          </CardContent>
        </Card>
      </div>

      {/* Routes */}
      <Card>
        <CardHeader>
          <CardTitle>Optimized Collection Routes</CardTitle>
          <CardDescription>AI-optimized routes based on real-time IoT sensor data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.routes.map((route) => (
              <Card key={route.id} className="border-l-4 border-l-emerald-500">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{route.name}</h3>
                      <Badge className={statusColors[route.status]}>
                        {route.status.charAt(0).toUpperCase() + route.status.slice(1)}
                      </Badge>
                    </div>
                    <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {route.efficiency}%
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Distance</p>
                      <p className="font-semibold">{route.distance.toFixed(1)} km</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Time</p>
                      <p className="font-semibold">{route.estimatedTime} min</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Bins</p>
                      <p className="font-semibold">{route.bins}</p>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <p>Bin IDs: {route.binIds.join(", ")}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Performance</CardTitle>
          <CardDescription>Route distance and efficiency throughout the day</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data.timeData}>
              <defs>
                <linearGradient id="colorDistance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="time" stroke="var(--color-muted-foreground)" />
              <YAxis yAxisId="left" stroke="var(--color-muted-foreground)" />
              <YAxis yAxisId="right" orientation="right" stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="distance"
                stroke="#06b6d4"
                fillOpacity={1}
                fill="url(#colorDistance)"
                name="Distance (km)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="efficiency"
                stroke="#10b981"
                strokeWidth={2}
                name="Efficiency %"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
