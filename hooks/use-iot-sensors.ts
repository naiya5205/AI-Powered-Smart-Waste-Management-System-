"use client"

import { useState, useEffect, useCallback } from "react"
import type { WasteBin } from "@/lib/iot-sensors"
import { simulateSensorUpdate, calculateCollectionPriority } from "@/lib/iot-sensors"

export function useIoTSensors() {
  const [bins, setBins] = useState<WasteBin[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [error, setError] = useState<string | null>(null)

  // Fetch initial dataset
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/iot-dataset.json")

        if (!response.ok) {
          throw new Error(`Failed to fetch IoT dataset: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()
        setBins(data.bins)
        setError(null)
        setLoading(false)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to fetch IoT dataset"
        console.error("[v0] Error fetching dataset:", errorMessage)
        setError(errorMessage)
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Simulate real-time sensor updates
  useEffect(() => {
    if (bins.length === 0) return

    const interval = setInterval(() => {
      setBins((prevBins) => prevBins.map((bin) => simulateSensorUpdate(bin)))
      setLastUpdate(new Date())
    }, 5000) // Update every 5 seconds

    return () => clearInterval(interval)
  }, [bins.length])

  const getPrioritizedBins = useCallback(() => {
    return calculateCollectionPriority(bins)
  }, [bins])

  const getCriticalBins = useCallback(() => {
    return bins.filter((bin) => bin.status === "critical")
  }, [bins])

  const getAverageMetrics = useCallback(() => {
    if (bins.length === 0) return { avgFill: 0, avgTemp: 0, avgWeight: 0 }

    const avgFill = bins.reduce((sum, bin) => sum + bin.fillLevel, 0) / bins.length
    const avgTemp = bins.reduce((sum, bin) => sum + bin.temperature, 0) / bins.length
    const avgWeight = bins.reduce((sum, bin) => sum + bin.weight, 0) / bins.length

    return {
      avgFill: Math.round(avgFill * 10) / 10,
      avgTemp: Math.round(avgTemp * 10) / 10,
      avgWeight: Math.round(avgWeight * 10) / 10,
    }
  }, [bins])

  return {
    bins,
    loading,
    error,
    lastUpdate,
    getPrioritizedBins,
    getCriticalBins,
    getAverageMetrics,
  }
}
