"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, Loader2, BarChart3 } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ClassificationResult {
  category: string
  confidence: number
  recyclable: boolean
  recommendations: string[]
  wasteType: string
  processingTime: number
}

interface ClassificationHistory {
  id: string
  category: string
  confidence: number
  timestamp: Date
}

export function WasteClassifier() {
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ClassificationResult | null>(null)
  const [history, setHistory] = useState<ClassificationHistory[]>([])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setImage(event.target?.result as string)
        classifyWaste()
      }
      reader.readAsDataURL(file)
    }
  }

  const classifyWaste = async () => {
    setLoading(true)
    const processingTime = Math.random() * 2000 + 1000
    await new Promise((resolve) => setTimeout(resolve, processingTime))

    const mockResults: ClassificationResult[] = [
      {
        category: "Plastic Bottle",
        confidence: 0.96,
        recyclable: true,
        wasteType: "Plastic",
        processingTime: Math.round(processingTime),
        recommendations: ["Place in recycling bin", "Remove cap before recycling", "Rinse container"],
      },
      {
        category: "Organic Waste",
        confidence: 0.92,
        recyclable: true,
        wasteType: "Organic",
        processingTime: Math.round(processingTime),
        recommendations: ["Compost this item", "Separate from other waste", "Use green bin"],
      },
      {
        category: "Paper",
        confidence: 0.94,
        recyclable: true,
        wasteType: "Paper",
        processingTime: Math.round(processingTime),
        recommendations: ["Flatten before recycling", "Remove plastic coating if any", "Use blue bin"],
      },
      {
        category: "Glass Jar",
        confidence: 0.98,
        recyclable: true,
        wasteType: "Glass",
        processingTime: Math.round(processingTime),
        recommendations: ["Remove metal lid", "Rinse thoroughly", "Place in glass recycling"],
      },
      {
        category: "Metal Can",
        confidence: 0.95,
        recyclable: true,
        wasteType: "Metal",
        processingTime: Math.round(processingTime),
        recommendations: ["Rinse before recycling", "Crush to save space", "Use metal bin"],
      },
    ]

    const newResult = mockResults[Math.floor(Math.random() * mockResults.length)]
    setResult(newResult)

    setHistory((prev) => [
      {
        id: `${Date.now()}`,
        category: newResult.category,
        confidence: newResult.confidence,
        timestamp: new Date(),
      },
      ...prev.slice(0, 9),
    ])

    setLoading(false)
  }

  const categoryColors: Record<string, string> = {
    "Plastic Bottle": "from-blue-500 to-cyan-500",
    "Organic Waste": "from-green-500 to-emerald-500",
    Paper: "from-amber-500 to-orange-500",
    "Glass Jar": "from-indigo-500 to-blue-500",
    "Metal Can": "from-gray-500 to-slate-500",
  }

  const wasteTypeStats = [
    { name: "Plastic", count: history.filter((h) => h.category.includes("Plastic")).length },
    { name: "Organic", count: history.filter((h) => h.category.includes("Organic")).length },
    { name: "Paper", count: history.filter((h) => h.category.includes("Paper")).length },
    { name: "Glass", count: history.filter((h) => h.category.includes("Glass")).length },
    { name: "Metal", count: history.filter((h) => h.category.includes("Metal")).length },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Waste Classification</CardTitle>
          <CardDescription>Upload an image to classify waste and get recycling recommendations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-12 hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => document.getElementById("image-input")?.click()}
          >
            {image ? (
              <img src={image || "/placeholder.svg"} alt="Uploaded waste" className="max-h-64 rounded-lg" />
            ) : (
              <div className="text-center">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium">Click to upload waste image</p>
                <p className="text-sm text-muted-foreground">or drag and drop</p>
              </div>
            )}
            <input id="image-input" type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
              <span>Analyzing waste with AI...</span>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4">
              <div
                className={`bg-gradient-to-r ${categoryColors[result.category] || "from-gray-500 to-gray-600"} rounded-lg p-6 text-white`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-2xl font-bold">{result.category}</h3>
                  <span className="text-lg font-semibold">{Math.round(result.confidence * 100)}% confidence</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${result.recyclable ? "bg-white/20" : "bg-red-500/20"}`}
                  >
                    {result.recyclable ? "♻️ Recyclable" : "⚠️ Non-recyclable"}
                  </span>
                  <span className="text-sm opacity-75">Processing time: {result.processingTime}ms</span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Recommendations:</h4>
                <ul className="space-y-2">
                  {result.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-primary font-bold mt-1">•</span>
                      <span className="text-foreground">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                onClick={() => {
                  setImage(null)
                  setResult(null)
                }}
                variant="outline"
                className="w-full"
              >
                Classify Another Item
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Classification Statistics
            </CardTitle>
            <CardDescription>Waste types classified in this session</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={wasteTypeStats}>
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
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Classifications</CardTitle>
            <CardDescription>Last {history.length} items classified</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {history.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">{item.category}</p>
                    <p className="text-sm text-muted-foreground">{item.timestamp.toLocaleTimeString()}</p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {Math.round(item.confidence * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
