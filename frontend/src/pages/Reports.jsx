"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"

export function Reports() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [reportType, setReportType] = useState("inventory")
  const [lendings, setLendings] = useState([])

  useEffect(() => {
    fetchData()
  }, [reportType])

  const fetchData = async () => {
    try {
      setLoading(true)
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const [invRes, lendRes] = await Promise.all([
        fetch(`${baseUrl}/inventory`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${baseUrl}/lendings`, { headers: { Authorization: `Bearer ${token}` } }),
      ])
      if (invRes.ok) setItems(await invRes.json())
      if (lendRes.ok) setLendings(await lendRes.json())
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = () => {
    const headers = ["Item Name", "Category", "Quantity", "Unit", "Location"]
    const rows = items.map((item) => [item.name, item.category, item.quantity, item.unit, item.location])

    let csv = headers.join(",") + "\n"
    rows.forEach((row) => {
      csv += row.map((cell) => `"${cell}"`).join(",") + "\n"
    })

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleExportJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      totalItems: items.length,
      items: items,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-report-${new Date().toISOString().split("T")[0]}.json`
    a.click()
  }

  const totalValue = items.reduce((sum, item) => sum + item.quantity, 0)
  const lowStockCount = items.filter((item) => item.quantity <= 10).length
  const categoryBreakdown = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.quantity
    return acc
  }, {})

  const filteredItems = reportType === "lowstock" ? items.filter((item) => item.quantity <= 10) : items
  const totalLendings = lendings.length
  const currentlyOut = lendings.filter((l) => !l.returned_at).length
  const totalLentQty = lendings.reduce((s, l) => s + l.quantity, 0)

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={t("reports")} />
        <div className="flex-1 overflow-auto p-6">
          {/* Report Type Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("reportType")}</h2>
            <div className="flex space-x-4">
              <button
                onClick={() => setReportType("inventory")}
                className={`px-4 py-2 rounded-lg transition ${
                  reportType === "inventory" ? "bg-blue-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {t("fullInventory")}
              </button>
              <button
                onClick={() => setReportType("lowstock")}
                className={`px-4 py-2 rounded-lg transition ${
                  reportType === "lowstock" ? "bg-blue-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {t("lowStockItems")}
              </button>
            </div>
          </div>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalItems")}</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{items.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalQuantity")}</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{totalValue}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("lowStockItems")}</p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{lowStockCount}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalLendingRecords")}</p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalLendings}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{t("currentlyOut")}</p>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{currentlyOut}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalQuantityLent")}</p>
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{totalLentQty}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("categoryBreakdown")}</h2>
            <div className="space-y-3">
              {Object.entries(categoryBreakdown).map(([category, quantity]) => (
                <div key={category} className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300">{category}</span>
                  <div className="flex items-center space-x-4">
                    <div className="w-48 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(quantity / totalValue) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-gray-900 dark:text-white font-medium w-12 text-right">{quantity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items Table */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              {reportType === "lowstock" ? t("lowStockItems") : t("allItems")}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">{t("itemName")}</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">{t("category")}</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">{t("quantity")}</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">{t("unit")}</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">{t("location")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-2 text-gray-900 dark:text-white">{item.name}</td>
                      <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{item.category}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            item.quantity <= 10 ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200" : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {item.quantity}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{item.unit}</td>
                      <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{item.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Export Options */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("exportReport")}</h2>
            <div className="flex space-x-4">
              <button
                onClick={handleExportCSV}
                className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-6 py-2 rounded-lg transition"
              >
                {t("exportAsCSV")}
              </button>
              <button
                onClick={handleExportJSON}
                className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition"
              >
                {t("exportAsJSON")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
