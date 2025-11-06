import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch("/iot-dataset.json")
    const data = await response.json()

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      data,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch sensor data" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const sensorReading = await request.json()

    // Simulate storing sensor data
    console.log("[v0] Received sensor reading:", sensorReading)

    return NextResponse.json({
      success: true,
      message: "Sensor data received and processed",
      reading: sensorReading,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to process sensor data" }, { status: 400 })
  }
}
