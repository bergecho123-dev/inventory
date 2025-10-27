"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { InventoryTable } from "../components/InventoryTable"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Modal } from "../components/Modal"

export function Inventory() {
  const { token, user } = useAuth()
  const { t } = useLanguage()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [formData, setFormData] = useState({ name: "", category: "", quantity: 0, unit: "", location: "", serial_number: "" })

  useEffect(() => {
    fetchItems()
  }, [])

  async function fetchItems() {
    try {
      setLoading(true)
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const res = await fetch(`${baseUrl}/inventory`, { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        setItems(data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const openAdd = () => {
    setEditingItem(null)
    setSelectedFile(null)
    setFormData({ name: "", category: "", quantity: 0, unit: "", location: "", serial_number: "" })
    setShowModal(true)
  }

  const submitItem = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const fd = new FormData()
      fd.append("name", formData.name)
      fd.append("category", formData.category)
      fd.append("quantity", String(formData.quantity))
      fd.append("unit", formData.unit)
      fd.append("location", formData.location)
      if (selectedFile) fd.append("file", selectedFile)
      const method = editingItem ? "PUT" : "POST"
      const url = editingItem ? `${baseUrl}/inventory/${editingItem.id}` : `${baseUrl}/inventory`
      const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body: fd })
      if (res.ok) {
        await fetchItems()
        setShowModal(false)
      }
    } catch (e) {
      console.error("save item failed", e)
    }
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={t("inventory")} />
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t("allInventoryItems")}</h2>
              {user?.role === "store_manager" && (
                <button
                  onClick={openAdd}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
                >
                  + {t("addItem")}
                </button>
              )}
            </div>
            <InventoryTable items={items} loading={loading} onEdit={() => {}} onDelete={() => {}} showActions={user?.role !== "admin"} />
          </div>
        </div>
      </div>
      <Modal
        isOpen={showModal}
        title={editingItem ? t("editItem") : t("addItem")}
        onClose={() => setShowModal(false)}
        onSubmit={submitItem}
        submitLabel={editingItem ? t("update") : t("create")}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("itemName")}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("itemName")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("category")}</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("category")}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("quantity")}</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={t("quantity")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("unit")}</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={t("unit")}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("location")}</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("location")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("serialNumber")}</label>
            <input
              type="text"
              value={formData.serial_number}
              onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("serialNumber")}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
