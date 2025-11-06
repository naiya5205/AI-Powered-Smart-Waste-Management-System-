"use client"

import { useState } from "react"
import { Dashboard } from "@/components/dashboard"
import { RouteOptimizer } from "@/components/route-optimizer"
import { BinMonitoring } from "@/components/bin-monitoring"
import { IoTSensors } from "@/components/iot-sensors"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard")

  return (
    <main className="min-h-screen bg-background">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="border-b border-border bg-card sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">WM</span>
                </div>
                <h1 className="text-xl font-bold text-foreground">SmartWaste AI</h1>
              </div>
              <TabsList className="grid w-fit grid-cols-4 gap-1">
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="sensors">Sensors</TabsTrigger>
                <TabsTrigger value="routes">Routes</TabsTrigger>
                <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
              </TabsList>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <TabsContent value="dashboard" className="space-y-6">
            <Dashboard />
          </TabsContent>

          <TabsContent value="sensors" className="space-y-6">
            <IoTSensors />
          </TabsContent>

          <TabsContent value="routes" className="space-y-6">
            <RouteOptimizer />
          </TabsContent>

          <TabsContent value="monitoring" className="space-y-6">
            <BinMonitoring />
          </TabsContent>
        </div>
      </Tabs>
    </main>
  )
}
