export interface IoTSensor {
  id: string
  binId: string
  location: string
  sensorType: "fill_level" | "temperature" | "weight" | "humidity" | "motion"
  value: number
  unit: string
  timestamp: Date
  status: "active" | "inactive" | "error"
}

export interface WasteBin {
  id: string
  location: string
  latitude: number
  longitude: number
  capacity: number
  sensors: IoTSensor[]
  fillLevel: number
  temperature: number
  weight: number
  lastCollection: Date
  nextCollection: Date
  status: "critical" | "warning" | "normal"
}

export interface SensorReading {
  binId: string
  timestamp: Date
  fillLevel: number
  temperature: number
  weight: number
  humidity: number
  motionDetected: boolean
}

// Generate realistic IoT sensor data
export function generateSensorReading(bin: WasteBin): SensorReading {
  const now = new Date()

  // Simulate gradual fill increase with some randomness
  const fillIncrease = Math.random() * 5 + 2
  const newFillLevel = Math.min(100, bin.fillLevel + fillIncrease)

  // Temperature varies slightly
  const tempVariation = (Math.random() - 0.5) * 2
  const newTemp = Math.max(15, Math.min(35, bin.temperature + tempVariation))

  // Weight increases with fill level
  const newWeight = (newFillLevel / 100) * 200 + Math.random() * 10

  // Humidity based on temperature
  const humidity = 40 + (newTemp - 20) * 2 + Math.random() * 10

  // Motion detection (random)
  const motionDetected = Math.random() > 0.7

  return {
    binId: bin.id,
    timestamp: now,
    fillLevel: Math.round(newFillLevel * 10) / 10,
    temperature: Math.round(newTemp * 10) / 10,
    weight: Math.round(newWeight * 10) / 10,
    humidity: Math.round(humidity * 10) / 10,
    motionDetected,
  }
}

// Determine bin status based on fill level
export function determineBinStatus(fillLevel: number): "critical" | "warning" | "normal" {
  if (fillLevel >= 90) return "critical"
  if (fillLevel >= 70) return "warning"
  return "normal"
}

// Calculate collection priority
export function calculateCollectionPriority(bins: WasteBin[]): WasteBin[] {
  return [...bins].sort((a, b) => {
    // Critical bins first
    if (a.status !== b.status) {
      const statusPriority = { critical: 0, warning: 1, normal: 2 }
      return statusPriority[a.status] - statusPriority[b.status]
    }
    // Then by fill level
    return b.fillLevel - a.fillLevel
  })
}

// Simulate real-time sensor updates
export function simulateSensorUpdate(bin: WasteBin): WasteBin {
  const reading = generateSensorReading(bin)

  return {
    ...bin,
    fillLevel: reading.fillLevel,
    temperature: reading.temperature,
    weight: reading.weight,
    status: determineBinStatus(reading.fillLevel),
    sensors: [
      {
        id: `sensor-fill-${bin.id}`,
        binId: bin.id,
        location: bin.location,
        sensorType: "fill_level",
        value: reading.fillLevel,
        unit: "%",
        timestamp: reading.timestamp,
        status: "active",
      },
      {
        id: `sensor-temp-${bin.id}`,
        binId: bin.id,
        location: bin.location,
        sensorType: "temperature",
        value: reading.temperature,
        unit: "°C",
        timestamp: reading.timestamp,
        status: "active",
      },
      {
        id: `sensor-weight-${bin.id}`,
        binId: bin.id,
        location: bin.location,
        sensorType: "weight",
        value: reading.weight,
        unit: "kg",
        timestamp: reading.timestamp,
        status: "active",
      },
      {
        id: `sensor-humidity-${bin.id}`,
        binId: bin.id,
        location: bin.location,
        sensorType: "humidity",
        value: reading.humidity,
        unit: "%",
        timestamp: reading.timestamp,
        status: "active",
      },
      {
        id: `sensor-motion-${bin.id}`,
        binId: bin.id,
        location: bin.location,
        sensorType: "motion",
        value: reading.motionDetected ? 1 : 0,
        unit: "bool",
        timestamp: reading.timestamp,
        status: "active",
      },
    ],
  }
}
