import { NavLink, Outlet } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard, Target, Search, Calculator, FileCheck, GanttChart, BookOpen, Database, Download, Upload, Menu, X
} from "lucide-react"
import { useState, useRef } from "react"
import { useAppStore } from "@/stores/app-store"

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "仪表盘" },
  { to: "/targets", icon: Target, label: "标的池管理" },
  { to: "/inspection", icon: Search, label: "勘察评估" },
  { to: "/finance", icon: Calculator, label: "财务分析" },
  { to: "/duediligence", icon: FileCheck, label: "尽调与合同" },
  { to: "/timeline", icon: GanttChart, label: "进度管理" },
  { to: "/knowledge", icon: BookOpen, label: "知识库" },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { exportData, importData } = useAppStore()
  const fileRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    const json = exportData()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `billiard-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      importData(reader.result as string)
      window.location.reload()
    }
    reader.readAsText(file)
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-white border-r border-gray-100">
      <div className="flex h-14 items-center gap-2 px-4 border-b border-gray-100">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
          <Target className="h-4 w-4 text-white" />
        </div>
        <div>
          <span className="text-sm font-medium">球房收购系统</span>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 p-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-primary-50 text-primary-700 font-medium"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <item.icon className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-100 p-2 space-y-1">
        <button onClick={handleExport} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 cursor-pointer transition-colors">
          <Download className="h-4 w-4" />
          <span>导出数据备份</span>
        </button>
        <button onClick={() => fileRef.current?.click()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 cursor-pointer transition-colors">
          <Upload className="h-4 w-4" />
          <span>导入数据恢复</span>
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs text-gray-400">
          <Database className="h-4 w-4" />
          <span>数据存于本地浏览器</span>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-56 lg:flex-col lg:flex-shrink-0">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-64 z-50 shadow-xl">
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <div className="flex lg:hidden items-center h-14 px-4 border-b border-gray-100 bg-white">
          <button onClick={() => setMobileOpen(true)} className="mr-3 cursor-pointer">
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600">
              <Target className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-medium">球房收购系统</span>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-4 lg:p-6">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
