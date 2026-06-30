import { useState, useMemo } from "react"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input, Textarea, Label } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/misc"
import { formatCurrency, generateId } from "@/lib/utils"
import { FileCheck, AlertTriangle, Shield, Plus, Trash2 } from "lucide-react"
import type { DueDiligence, DueDiligenceItem, Risk, RiskLevel } from "@/types"

const defaultItems: Omit<DueDiligenceItem, "id">[] = [
  { category: "租约", name: "核实租赁合同原件", checked: false, notes: "" },
  { category: "租约", name: "确认剩余租期及租金递增条款", checked: false, notes: "" },
  { category: "租约", name: "确认转租/转让无需房东额外同意（或已获同意）", checked: false, notes: "" },
  { category: "证照", name: "核实营业执照经营范围、有效期", checked: false, notes: "" },
  { category: "证照", name: "确认消防验收合格证明", checked: false, notes: "" },
  { category: "证照", name: "确认环保相关许可（如需）", checked: false, notes: "" },
  { category: "财务", name: "核实近半年水电费缴纳记录", checked: false, notes: "" },
  { category: "财务", name: "确认无欠租、无欠薪", checked: false, notes: "" },
  { category: "财务", name: "确认无对外担保/抵押/未结诉讼", checked: false, notes: "" },
  { category: "资产", name: "逐一核对设备清单（球桌/灯光/空调/音响等）", checked: false, notes: "" },
  { category: "资产", name: "检查设备成色和维修记录", checked: false, notes: "" },
  { category: "资产", name: "确认会员储值余额及处理方案", checked: false, notes: "" },
  { category: "人员", name: "了解现有员工情况（人数/薪资/劳动关系）", checked: false, notes: "" },
  { category: "人员", name: "明确员工去留方案", checked: false, notes: "" },
]

export default function DueDiligencePage() {
  const { targets, updateTarget } = useAppStore()
  const [selectedId, setSelectedId] = useState<string>("")

  const target = targets.find(t => t.id === selectedId)
  const [dd, setDd] = useState<DueDiligence>(
    target?.dueDiligence || {
      items: defaultItems.map((item) => ({ ...item, id: generateId() })),
      contractCheck: { priceTerms: "", paymentSchedule: "", closingConditions: "", breachPenalties: "", transitionArrangement: "", otherTerms: "" },
      risks: [],
      attachments: [],
      progress: 0,
    }
  )

  const progress = useMemo(() => {
    if (dd.items.length === 0) return 0
    const done = dd.items.filter(i => i.checked).length
    return Math.round((done / dd.items.length) * 100)
  }, [dd.items])

  const handleToggleItem = (id: string) => {
    const items = dd.items.map(i => i.id === id ? { ...i, checked: !i.checked } : i)
    const newDd = { ...dd, items, progress: Math.round((items.filter(i => i.checked).length / items.length) * 100) }
    setDd(newDd)
  }

  const handleSave = () => {
    if (!target) return
    const finalDd = { ...dd, progress }
    updateTarget(target.id, { dueDiligence: finalDd })
  }

  const handleAddRisk = () => {
    setDd({ ...dd, risks: [...dd.risks, { id: generateId(), level: "medium" as RiskLevel, description: "", mitigation: "" }] })
  }

  const handleUpdateRisk = (id: string, data: Partial<Risk>) => {
    setDd({ ...dd, risks: dd.risks.map(r => r.id === id ? { ...r, ...data } : r) })
  }

  const handleDeleteRisk = (id: string) => {
    setDd({ ...dd, risks: dd.risks.filter(r => r.id !== id) })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-gray-900">尽调与合同</h1>
        <p className="text-sm text-gray-500 mt-1">尽职调查清单 + 合同条款检查 + 风险标记</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <Label>选择标的</Label>
          <Select
            options={[{ value: "", label: "请选择要尽调的标的" }, ...targets.filter(t => !["completed", "abandoned"].includes(t.status)).map(t => ({ value: t.id, label: `${t.name}（${formatCurrency(t.askingPrice)}）` }))]}
            value={selectedId}
            onChange={(e) => { setSelectedId(e.target.value); if (e.target.value) { const t = targets.find(x => x.id === e.target.value); if (t?.dueDiligence) setDd(t.dueDiligence); else setDd({ items: defaultItems.map(d => ({ ...d, id: generateId() })), contractCheck: { priceTerms: "", paymentSchedule: "", closingConditions: "", breachPenalties: "", transitionArrangement: "", otherTerms: "" }, risks: [], attachments: [], progress: 0 }); } }}
            className="mt-1"
          />
        </CardContent>
      </Card>

      {!target ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FileCheck className="h-8 w-8 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">请先选择一个标的</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Progress */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{target.name} - 尽调进度</CardTitle>
              <Badge variant={progress === 100 ? "success" : progress >= 50 ? "warning" : "secondary"}>{progress}%</Badge>
            </CardHeader>
            <CardContent>
              <Progress value={progress} className="h-3" />
            </CardContent>
          </Card>

          {/* Checklist */}
          <Card>
            <CardHeader><CardTitle className="text-base">尽调清单</CardTitle></CardHeader>
            <CardContent>
              {dd.items.map((item) => (
                <div key={item.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => handleToggleItem(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-600 cursor-pointer flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs flex-shrink-0">{item.category}</Badge>
                      <p className={`text-sm ${item.checked ? "line-through text-gray-400" : ""}`}>{item.name}</p>
                    </div>
                    <Input
                      placeholder="备注..."
                      value={item.notes}
                      onChange={(e) => {
                        const items = dd.items.map(i => i.id === item.id ? { ...i, notes: e.target.value } : i)
                        setDd({ ...dd, items })
                      }}
                      className="mt-1 h-7 text-xs"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Contract check */}
          <Card>
            <CardHeader><CardTitle className="text-base">合同条款检查</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div><Label>转让价款条款</Label><Textarea value={dd.contractCheck.priceTerms} onChange={(e) => setDd({ ...dd, contractCheck: { ...dd.contractCheck, priceTerms: e.target.value } })} className="mt-1" rows={2} /></div>
              <div><Label>付款节点安排</Label><Textarea value={dd.contractCheck.paymentSchedule} onChange={(e) => setDd({ ...dd, contractCheck: { ...dd.contractCheck, paymentSchedule: e.target.value } })} className="mt-1" rows={2} /></div>
              <div><Label>交割条件</Label><Textarea value={dd.contractCheck.closingConditions} onChange={(e) => setDd({ ...dd, contractCheck: { ...dd.contractCheck, closingConditions: e.target.value } })} className="mt-1" rows={2} /></div>
              <div><Label>违约责任</Label><Textarea value={dd.contractCheck.breachPenalties} onChange={(e) => setDd({ ...dd, contractCheck: { ...dd.contractCheck, breachPenalties: e.target.value } })} className="mt-1" rows={2} /></div>
              <div><Label>过渡期安排</Label><Textarea value={dd.contractCheck.transitionArrangement} onChange={(e) => setDd({ ...dd, contractCheck: { ...dd.contractCheck, transitionArrangement: e.target.value } })} className="mt-1" rows={2} /></div>
              <div><Label>其他条款</Label><Textarea value={dd.contractCheck.otherTerms} onChange={(e) => setDd({ ...dd, contractCheck: { ...dd.contractCheck, otherTerms: e.target.value } })} className="mt-1" rows={2} /></div>
            </CardContent>
          </Card>

          {/* Risks */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">风险标记 ({dd.risks.length})</CardTitle>
              <Button variant="outline" size="sm" onClick={handleAddRisk}><Plus className="h-4 w-4" /> 添加风险</Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {dd.risks.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">暂无风险标记，点击"添加风险"开始</p>
              ) : (
                dd.risks.map((risk) => (
                  <div key={risk.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100">
                    <Select
                      options={[{ value: "high", label: "高风险" }, { value: "medium", label: "中风险" }, { value: "low", label: "低风险" }]}
                      value={risk.level}
                      onChange={(e) => handleUpdateRisk(risk.id, { level: e.target.value as RiskLevel })}
                      className="w-24 flex-shrink-0"
                    />
                    <div className="flex-1 space-y-2">
                      <Input placeholder="风险描述" value={risk.description} onChange={(e) => handleUpdateRisk(risk.id, { description: e.target.value })} className="h-8" />
                      <Input placeholder="应对措施" value={risk.mitigation} onChange={(e) => handleUpdateRisk(risk.id, { mitigation: e.target.value })} className="h-8" />
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteRisk(risk.id)}><Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" /></Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSave}><FileCheck className="h-4 w-4" /> 保存尽调数据</Button>
          </div>
        </div>
      )}
    </div>
  )
}
