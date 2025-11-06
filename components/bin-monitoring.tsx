"use client"

import { useState } from "react"
import { useIoTSensors } from "@/hooks/use-iot-sensors"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle, Clock, Thermometer, Weight } from "lucide-react"

export function BinMonitoring() {
  const { bins, loading, lastUpdate } = useIoTSensors()
  const [expandedBin, setExpandedBin] = useState<string | null>(null)

  if (loading) {
    return <div className="text-center py-12">Loading bin monitoring data...</div>
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
      case "warning":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100"
      default:
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "critical":
        return <AlertCircle className="w-5 h-5" />
      case "warning":
        return <Clock className="w-5 h-5" />
      default:
        return <CheckCircle className="w-5 h-5" />
    }
  }

  const criticalBins = bins.filter((b) => b.status === "critical")
  const warningBins = bins.filter((b) => b.status === "warning")
  const normalBins = bins.filter((b) => b.status === "normal")

  return (
    <div className="space-y-6">
      {/* Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Critical Bins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">{criticalBins.length}</div>
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">Immediate collection needed</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Warning Bins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">{warningBins.length}</div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Scheduled for collection</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Normal Bins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{normalBins.length}</div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Operating normally</p>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Bin Monitoring */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Bin Monitoring</CardTitle>
          <CardDescription>
            Live status of all waste bins with IoT sensor data (Updated: {lastUpdate.toLocaleTimeString()})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {bins.map((bin) => (
              <div
                key={bin.id}
                className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => setExpandedBin(expandedBin === bin.id ? null : bin.id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{bin.location}</h3>
                    <p className="text-sm text-muted-foreground">{bin.id}</p>
                  </div>
                  <Badge className={getStatusColor(bin.status)}>
                    <span className="mr-1">{getStatusIcon(bin.status)}</span>
                    {bin.status.charAt(0).toUpperCase() + bin.status.slice(1)}
                  </Badge>
                </div>

                <div className="space-y-3">
                  {/* Fill Level */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Fill Level</span>
                      <span className="text-sm font-semibold">{bin.fillLevel}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          bin.fillLevel >= 90 ? "bg-red-500" : bin.fillLevel >= 70 ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${bin.fillLevel}%` }}
                      />
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Thermometer className="w-3 h-3" />
                        Temperature
                      </p>
                      <p className="font-medium">{bin.temperature}°C</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Weight className="w-3 h-3" />
                        Weight
                      </p>
                      <p className="font-medium">{bin.weight}kg</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Last Collection
                      </p>
                      <p className="font-medium text-xs">{new Date(bin.lastCollection).toLocaleTimeString()}</p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedBin === bin.id && (
                    <div className="mt-4 pt-4 border-t border-border space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Capacity</p>
                          <p className="font-medium">{bin.capacity} L</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Next Collection</p>
                          <p className="font-medium">{new Date(bin.nextCollection).toLocaleTimeString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Latitude</p>
                          <p className="font-medium text-xs">{bin.latitude.toFixed(4)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Longitude</p>
                          <p className="font-medium text-xs">{bin.longitude.toFixed(4)}</p>
                        </div>
                      </div>

                      {/* Sensor Details */}
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-sm font-semibold mb-2">Active Sensors ({bin.sensors.length})</p>
                        <div className="space-y-1 text-xs">
                          {bin.sensors.map((sensor) => (
                            <div key={sensor.id} className="flex items-center justify-between">
                              <span className="text-muted-foreground">{sensor.sensorType}</span>
                              <span className="font-medium">
                                {sensor.value} {sensor.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alert Summary */}
      {(criticalBins.length > 0 || warningBins.length > 0) && (
        <Card className="border-orange-200 dark:border-orange-800">
          <CardHeader>
            <CardTitle className="text-orange-600 dark:text-orange-400">Active Alerts</CardTitle>
            <CardDescription>Bins requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {criticalBins.map((bin) => (
                <div
                  key={bin.id}
                  className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <div>
                      <p className="font-semibold text-red-900 dark:text-red-100">{bin.location}</p>
                      <p className="text-sm text-red-700 dark:text-red-300">
                        Fill: {bin.fillLevel}% | Temp: {bin.temperature}°C
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-red-600 text-white">CRITICAL</Badge>
                </div>
              ))}
              {warningBins.map((bin) => (
                <div
                  key={bin.id}
                  className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <div>
                      <p className="font-semibold text-amber-900 dark:text-amber-100">{bin.location}</p>
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        Fill: {bin.fillLevel}% | Temp: {bin.temperature}°C
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-amber-600 text-white">WARNING</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
