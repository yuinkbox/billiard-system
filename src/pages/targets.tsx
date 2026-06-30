import { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/input"
import { Textarea } from "@/components/ui/input"
import { Separator } from "@/components/ui/misc"
import { formatCurrency, formatDate, generateId } from "@/lib/utils"
import { Plus, Search, LayoutGrid, List, Filter, ChevronRight, Trash2, CheckSquare, X } from "lucide-react"
import type { Target, TargetStatus } from "@/types"

const statusLabel: Record<TargetStatus, string> = {
  lead: "线索", inspecting: "勘察中", evaluating: "评估中",
  negotiating: "谈判中", signed: "已签约", completed: "已完成", abandoned: "已放弃",
}

const statusVariant: Record<TargetStatus, "default" | "secondary" | "warning" | "success" | "destructive"> = {
  lead: "secondary", inspecting: "default", evaluating: "warning",
  negotiating: "warning", signed: "success", completed: "success", abandoned: "destructive",
}

const emptyTarget: Omit<Target, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '', address: '', area: 0, tables: 0, tableBrands: '', askingPrice: 0,
  contactName: '', contactPhone: '', status: 'lead', source: '', district: 'mid',
  decoration: 'mid', isUrgent: false, notes: '',
}

export default function TargetsPage() {
  const navigate = useNavigate()
  const { targets, addTarget, updateTarget, deleteTarget, compareIds, toggleCompare, clearCompare } = useAppStore()
  const [viewMode, setViewMode] = useState<"card" | "list">("card")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<Target, 'id' | 'createdAt' | 'updatedAt'>>(emptyTarget)

  const filtered = useMemo(() => {
    let result = targets
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.address.toLowerCase().includes(q) ||
        t.contactName.toLowerCase().includes(q)
      )
    }
    if (statusFilter !== "all") {
      result = result.filter(t => t.status === statusFilter)
    }
    return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [targets, searchQuery, statusFilter])

  const comparedTargets = useMemo(() => targets.filter(t => compareIds.includes(t.id)), [targets, compareIds])

  const openAdd = () => {
    setEditingId(null)
    setForm(emptyTarget)
    setDialogOpen(true)
  }

  const openEdit = (t: Target) => {
    setEditingId(t.id)
    setForm({
      name: t.name, address: t.address, area: t.area, tables: t.tables,
      tableBrands: t.tableBrands, askingPrice: t.askingPrice,
      contactName: t.contactName, contactPhone: t.contactPhone,
      status: t.status, source: t.source, district: t.district,
      decoration: t.decoration, isUrgent: t.isUrgent, notes: t.notes,
    })
    setDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!form.name.trim()) return
    if (editingId) {
      updateTarget(editingId, form)
    } else {
      addTarget({
        ...form,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }
    setDialogOpen(false)
  }

  const handleStatusChange = (id: string, status: TargetStatus) => {
    updateTarget(id, { status })
  }

  const handleDelete = (id: string) => {
    if (window.confirm("确定要删除该标的吗？此操作不可恢复。")) {
      deleteTarget(id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">标的池管理</h1>
          <p className="text-sm text-gray-500 mt-1">{targets.length} 个标的</p>
        </div>
        <div className="flex items-center gap-2">
          {compareIds.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearCompare}>
              <X className="h-4 w-4" /> 取消对比 ({compareIds.length})
            </Button>
          )}
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> 新增标的
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="搜索名称、地址、联系人..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          options={[
            { value: "all", label: "全部状态" },
            { value: "lead", label: "线索" },
            { value: "inspecting", label: "勘察中" },
            { value: "evaluating", label: "评估中" },
            { value: "negotiating", label: "谈判中" },
            { value: "signed", label: "已签约" },
            { value: "completed", label: "已完成" },
            { value: "abandoned", label: "已放弃" },
          ]}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-32"
        />
        <div className="flex items-center rounded-lg border border-gray-200 p-0.5">
          <button onClick={() => setViewMode("card")} className={`p-1.5 rounded ${viewMode === "card" ? "bg-gray-100" : ""} cursor-pointer`}>
            <LayoutGrid className="h-4 w-4 text-gray-500" />
          </button>
          <button onClick={() => setViewMode("list")} className={`p-1.5 rounded ${viewMode === "list" ? "bg-gray-100" : ""} cursor-pointer`}>
            <List className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Compare panel */}
      {comparedTargets.length >= 2 && (
        <Card className="bg-primary-50/50 border-primary-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">对比模式 ({comparedTargets.length} 个标的)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {comparedTargets.map((t) => (
                <div key={t.id} className="rounded-lg bg-white p-3 border border-gray-100">
                  <p className="text-sm font-medium mb-2">{t.name}</p>
                  <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex justify-between"><span>转让价</span><span className="font-medium text-gray-900">{formatCurrency(t.askingPrice)}</span></div>
                    <div className="flex justify-between"><span>面积</span><span>{t.area} m²</span></div>
                    <div className="flex justify-between"><span>球桌</span><span>{t.tables} 张</span></div>
                    <div className="flex justify-between"><span>商圈</span><span>{t.district === "premium" ? "优" : t.district === "mid" ? "中" : "劣"}</span></div>
                    <div className="flex justify-between"><span>装修</span><span>{t.decoration === "high" ? "高" : t.decoration === "mid" ? "中" : "低"}</span></div>
                    <div className="flex justify-between"><span>月租金</span><span>{t.inspection ? formatCurrency(t.inspection.monthlyRent) : "--"}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Target cards */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-gray-400 mb-4">暂无标的数据</p>
            <Button variant="outline" onClick={openAdd}>添加第一个标的</Button>
          </CardContent>
        </Card>
      ) : viewMode === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <Card key={t.id} className="hover:border-gray-200 transition-colors cursor-pointer group" onClick={() => navigate(`/targets/${t.id}`)}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium truncate">{t.name}</h3>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{t.address}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleCompare(t.id) }}
                      className={`p-1 rounded cursor-pointer ${compareIds.includes(t.id) ? "bg-primary-50 text-primary-600" : "text-gray-300 hover:text-gray-500"}`}
                      title="加入对比"
                    >
                      <CheckSquare className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[t.status]}>{statusLabel[t.status]}</Badge>
                  {t.isUrgent && <Badge variant="destructive">急转</Badge>}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 rounded p-2">
                    <span className="text-gray-400">转让价</span>
                    <p className="text-sm font-medium text-gray-900">{formatCurrency(t.askingPrice)}</p>
                  </div>
                  <div className="bg-gray-50 rounded p-2">
                    <span className="text-gray-400">面积 / 球桌</span>
                    <p className="text-sm font-medium text-gray-900">{t.area}m² / {t.tables}张</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <select
                    value={t.status}
                    onChange={(e) => { e.stopPropagation(); handleStatusChange(t.id, e.target.value as TargetStatus) }}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs border border-gray-200 rounded px-2 py-1 cursor-pointer bg-white"
                  >
                    {Object.entries(statusLabel).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  <span className="text-xs text-gray-400">{formatDate(t.updatedAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500">
                  <th className="p-3 w-8"></th>
                  <th className="p-3">名称</th>
                  <th className="p-3">状态</th>
                  <th className="p-3">转让价</th>
                  <th className="p-3">面积</th>
                  <th className="p-3">球桌</th>
                  <th className="p-3">更新时间</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer" onClick={() => navigate(`/targets/${t.id}`)}>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => toggleCompare(t.id)}
                        className={`p-1 rounded cursor-pointer ${compareIds.includes(t.id) ? "bg-primary-50 text-primary-600" : "text-gray-300 hover:text-gray-500"}`}
                      >
                        <CheckSquare className="h-4 w-4" />
                      </button>
                    </td>
                    <td className="p-3">
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-gray-400 truncate max-w-48">{t.address}</p>
                    </td>
                    <td className="p-3"><Badge variant={statusVariant[t.status]}>{statusLabel[t.status]}</Badge></td>
                    <td className="p-3 text-sm font-medium">{formatCurrency(t.askingPrice)}</td>
                    <td className="p-3 text-sm text-gray-600">{t.area}m²</td>
                    <td className="p-3 text-sm text-gray-600">{t.tables}张</td>
                    <td className="p-3 text-xs text-gray-400">{formatDate(t.updatedAt)}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)}>
                        <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "编辑标的" : "新增标的"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label>球房名称 *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：VV桌球俱乐部" className="mt-1" />
            </div>
            <div className="col-span-2">
              <Label>地址</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="详细地址" className="mt-1" />
            </div>
            <div>
              <Label>面积 (m²)</Label>
              <Input type="number" value={form.area || ""} onChange={(e) => setForm({ ...form, area: Number(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <Label>球桌数量</Label>
              <Input type="number" value={form.tables || ""} onChange={(e) => setForm({ ...form, tables: Number(e.target.value) })} className="mt-1" />
            </div>
            <div className="col-span-2">
              <Label>球桌品牌</Label>
              <Input value={form.tableBrands} onChange={(e) => setForm({ ...form, tableBrands: e.target.value })} placeholder="如：乔氏金腿 x2, 来力 x10" className="mt-1" />
            </div>
            <div>
              <Label>转让报价 (¥)</Label>
              <Input type="number" value={form.askingPrice || ""} onChange={(e) => setForm({ ...form, askingPrice: Number(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <Label>状态</Label>
              <Select options={Object.entries(statusLabel).map(([k, v]) => ({ value: k, label: v }))} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TargetStatus })} className="mt-1" />
            </div>
            <div>
              <Label>联系人</Label>
              <Input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>联系电话</Label>
              <Input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>线索来源</Label>
              <Input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="如：58同城/朋友介绍" className="mt-1" />
            </div>
            <div>
              <Label>商圈等级</Label>
              <Select options={[{ value: "premium", label: "优" }, { value: "mid", label: "中" }, { value: "low", label: "劣" }]} value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value as Target["district"] })} className="mt-1" />
            </div>
            <div>
              <Label>装修档次</Label>
              <Select options={[{ value: "high", label: "高" }, { value: "mid", label: "中" }, { value: "low", label: "低" }]} value={form.decoration} onChange={(e) => setForm({ ...form, decoration: e.target.value as Target["decoration"] })} className="mt-1" />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="urgent" checked={form.isUrgent} onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-primary-600 cursor-pointer" />
              <Label>急转</Label>
            </div>
            <div className="col-span-2">
              <Label>备注</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="其他需要记录的信息" className="mt-1" rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>{editingId ? "保存修改" : "添加标的"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
