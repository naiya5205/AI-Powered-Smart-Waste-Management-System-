"use client"

import { useIoTSensors } from "@/hooks/use-iot-sensors"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle2, Thermometer, Weight, Droplets, Activity, Zap } from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts"
import { useState, useMemo } from "react"

export function IoTSensors() {
  const { bins, loading, lastUpdate } = useIoTSensors()
  const [selectedBinId, setSelectedBinId] = useState<string | null>(null)

  const selectedBin = useMemo(() => {
    if (!bins || bins.length === 0) return null
    if (!selectedBinId) return bins[0]
    return bins.find((b) => b.id === selectedBinId)
  }, [bins, selectedBinId])

  const sensorHistory = useMemo(() => {
    if (!selectedBin) return []
    // Generate mock historical data for the selected bin
    return Array.from({ length: 12 }, (_, i) => ({
      time: `${i * 5}m ago`,
      fillLevel: Math.max(0, selectedBin.fillLevel - (12 - i) * 2 + Math.random() * 5),
      temperature: selectedBin.temperature + (Math.random() - 0.5) * 3,
      weight: selectedBin.weight - (12 - i) * 1.5 + Math.random() * 3,
    }))
  }, [selectedBin])

  const sensorStats = useMemo(() => {
    if (!selectedBin || !selectedBin.sensors) return []
    return selectedBin.sensors.map((sensor) => ({
      type: sensor.sensorType,
      value: sensor.value,
      unit: sensor.unit,
      status: sensor.status,
      icon: getSensorIcon(sensor.sensorType),
    }))
  }, [selectedBin])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading sensor data...</p>
      </div>
    )
  }

  if (!bins || bins.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No sensor data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Sensor Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sensorStats.length > 0 ? (
          sensorStats.map((stat) => (
            <Card key={stat.type} className="border-l-4 border-l-emerald-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground capitalize">{stat.type.replace("_", " ")}</p>
                    <p className="text-2xl font-bold mt-1">
                      {stat.value}
                      <span className="text-sm text-muted-foreground ml-1">{stat.unit}</span>
                    </p>
                  </div>
                  <div className="text-emerald-500">{stat.icon}</div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  {stat.status === "active" ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600">Active</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <span className="text-xs text-red-600">{stat.status}</span>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full">
            <CardContent className="pt-6">
              <p className="text-muted-foreground">No sensor data available for selected bin</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Bin Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Bin for Detailed Analysis</CardTitle>
          <CardDescription>Choose a waste bin to view detailed sensor readings and historical data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {bins.map((bin) => (
              <button
                key={bin.id}
                onClick={() => setSelectedBinId(bin.id)}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  selectedBin?.id === bin.id
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                    : "border-border hover:border-emerald-300"
                }`}
              >
                <p className="font-semibold text-sm">{bin.location}</p>
                <p className="text-xs text-muted-foreground mt-1">Fill: {bin.fillLevel.toFixed(1)}%</p>
                <Badge className="mt-2 text-xs" variant={bin.status === "critical" ? "destructive" : "secondary"}>
                  {bin.status}
                </Badge>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Historical Data Charts */}
      {selectedBin && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Fill Level Trend</CardTitle>
              <CardDescription>Historical fill level data for {selectedBin.location}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={sensorHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="fillLevel" stroke="#10b981" name="Fill Level (%)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Temperature Trend</CardTitle>
                <CardDescription>Temperature readings over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={sensorHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="temperature" stroke="#f59e0b" name="Temperature (°C)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weight Trend</CardTitle>
                <CardDescription>Weight readings over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={sensorHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="weight" fill="#8b5cf6" name="Weight (kg)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Sensor Information */}
          {selectedBin.sensors && selectedBin.sensors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Detailed Sensor Information</CardTitle>
                <CardDescription>Complete sensor data for {selectedBin.location}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedBin.sensors.map((sensor) => (
                    <div key={sensor.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="text-emerald-500">{getSensorIcon(sensor.sensorType)}</div>
                        <div>
                          <p className="font-semibold capitalize">{sensor.sensorType.replace("_", " ")}</p>
                          <p className="text-sm text-muted-foreground">
                            Last updated: {new Date(sensor.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">
                          {sensor.value}
                          <span className="text-sm text-muted-foreground ml-1">{sensor.unit}</span>
                        </p>
                        <Badge variant={sensor.status === "active" ? "default" : "destructive"} className="mt-1">
                          {sensor.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Last Update Info */}
      <div className="text-center text-sm text-muted-foreground">
        Last updated: {lastUpdate.toLocaleTimeString()} • Auto-refreshing every 5 seconds
      </div>
    </div>
  )
}

function getSensorIcon(sensorType: string) {
  switch (sensorType) {
    case "temperature":
      return <Thermometer className="w-5 h-5" />
    case "weight":
      return <Weight className="w-5 h-5" />
    case "humidity":
      return <Droplets className="w-5 h-5" />
    case "motion":
      return <Activity className="w-5 h-5" />
    case "fill_level":
      return <Zap className="w-5 h-5" />
    default:
      return <Zap className="w-5 h-5" />
  }
}
