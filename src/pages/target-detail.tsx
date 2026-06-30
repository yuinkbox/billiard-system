import { useParams, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input, Textarea, Label } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/misc"
import { Progress } from "@/components/ui/misc"
import { formatCurrency, formatDate } from "@/lib/utils"
import { ArrowLeft, Edit3, MapPin, Phone, User, Calendar } from "lucide-react"
import type { Inspection, TargetStatus } from "@/types"

const statusLabel: Record<TargetStatus, string> = {
  lead: "线索", inspecting: "勘察中", evaluating: "评估中",
  negotiating: "谈判中", signed: "已签约", completed: "已完成", abandoned: "已放弃",
}

const defaultInspection: Inspection = {
  locationScore: 3, footTraffic: 3, transportAccess: 3, parkingScore: 3, competitorsNearby: 0, visibilityScore: 3, locationNotes: "",
  tableCondition: 3, tableBrandScore: 3, decorationCondition: 3, lightingScore: 3, airconScore: 3, restroomScore: 3, loungeScore: 3, barScore: 3, hardwareNotes: "",
  monthlyRevenue: 0, tableFeeRevenue: 0, foodRevenue: 0, avgTicketPrice: 0, dailyTraffic: 0, peakHours: "", memberCount: 0, revenueNotes: "",
  monthlyRent: 0, propertyFee: 0, laborCost: 0, utilityCost: 0, suppliesCost: 0, otherCost: 0, costNotes: "",
  bizLicense: false, firePermit: false, envPermit: false, leaseRemainingMonths: 0, rentEscalation: "", transferRestriction: "", complianceNotes: "",
  strengths: "", weaknesses: "", opportunities: "", threats: "", totalScore: 0, swotSummary: "", inspectedAt: "",
}

function ScoreInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 w-24 flex-shrink-0">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} onClick={() => onChange(s)}
            className={`w-7 h-7 rounded text-xs font-medium cursor-pointer transition-colors ${value >= s ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function TargetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { targets, updateTarget, deleteTarget } = useAppStore()
  const target = targets.find((t) => t.id === id)
  const [inspection, setInspection] = useState<Inspection>(target?.inspection || defaultInspection)
  const [activeTab, setActiveTab] = useState("overview")

  if (!target) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-400 mb-4">标的未找到</p>
        <Button variant="outline" onClick={() => navigate("/targets")}>返回列表</Button>
      </div>
    )
  }

  const calcTotalScore = () => {
    const locationAvg = (inspection.locationScore + inspection.footTraffic + inspection.transportAccess + inspection.parkingScore + inspection.visibilityScore) / 5
    const hardwareAvg = (inspection.tableCondition + inspection.tableBrandScore + inspection.decorationCondition + inspection.lightingScore + inspection.airconScore + inspection.restroomScore + inspection.loungeScore + inspection.barScore) / 8
    const weighted = locationAvg * 0.25 + hardwareAvg * 0.3
    return Math.round(weighted * 100) / 10
  }

  const handleSaveInspection = () => {
    const scored = { ...inspection, totalScore: calcTotalScore(), inspectedAt: new Date().toISOString() }
    updateTarget(target.id, { inspection: scored, status: "evaluating" })
    setInspection(scored)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate("/targets")} className="cursor-pointer hover:bg-gray-100 rounded-lg p-1">
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-medium text-gray-900">{target.name}</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
            <MapPin className="h-3.5 w-3.5" /> {target.address}
            <span className="text-gray-300">|</span>
            <Badge variant="secondary">{statusLabel[target.status]}</Badge>
            {target.isUrgent && <Badge variant="destructive">急转</Badge>}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => { if (window.confirm("确定删除？")) { deleteTarget(target.id); navigate("/targets") } }}>
          删除
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">基本信息</TabsTrigger>
          <TabsTrigger value="inspection">勘察评估</TabsTrigger>
          <TabsTrigger value="finance">财务数据</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-base">标的信息</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-gray-400">面积</span><p className="font-medium">{target.area} m²</p></div>
                  <div><span className="text-gray-400">球桌数量</span><p className="font-medium">{target.tables} 张</p></div>
                  <div><span className="text-gray-400">球桌品牌</span><p className="font-medium">{target.tableBrands || "--"}</p></div>
                  <div><span className="text-gray-400">转让报价</span><p className="font-medium text-lg">{formatCurrency(target.askingPrice)}</p></div>
                  <div><span className="text-gray-400">商圈等级</span><p className="font-medium">{target.district === "premium" ? "优" : target.district === "mid" ? "中" : "劣"}</p></div>
                  <div><span className="text-gray-400">装修档次</span><p className="font-medium">{target.decoration === "high" ? "高" : target.decoration === "mid" ? "中" : "低"}</p></div>
                  <div><span className="text-gray-400">线索来源</span><p className="font-medium">{target.source || "--"}</p></div>
                  <div><span className="text-gray-400">创建时间</span><p className="font-medium">{formatDate(target.createdAt)}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">联系信息</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-gray-400" />
                  <span>{target.contactName || "--"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span>{target.contactPhone || "--"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span>更新于 {formatDate(target.updatedAt)}</span>
                </div>
                {target.notes && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs text-gray-400 mb-1">备注</p>
                      <p className="text-sm">{target.notes}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inspection">
          <div className="space-y-4">
            {/* Location */}
            <Card>
              <CardHeader><CardTitle className="text-base">一、位置商圈</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <ScoreInput label="商圈等级" value={inspection.locationScore} onChange={(v) => setInspection({...inspection, locationScore: v})} />
                <ScoreInput label="人流量" value={inspection.footTraffic} onChange={(v) => setInspection({...inspection, footTraffic: v})} />
                <ScoreInput label="交通便利度" value={inspection.transportAccess} onChange={(v) => setInspection({...inspection, transportAccess: v})} />
                <ScoreInput label="停车条件" value={inspection.parkingScore} onChange={(v) => setInspection({...inspection, parkingScore: v})} />
                <ScoreInput label="可见度" value={inspection.visibilityScore} onChange={(v) => setInspection({...inspection, visibilityScore: v})} />
                <div>
                  <Label>周边竞品数量</Label>
                  <Input type="number" value={inspection.competitorsNearby || ""} onChange={(e) => setInspection({...inspection, competitorsNearby: Number(e.target.value)})} className="mt-1 w-32" />
                </div>
                <div>
                  <Label>位置备注</Label>
                  <Textarea value={inspection.locationNotes} onChange={(e) => setInspection({...inspection, locationNotes: e.target.value})} className="mt-1" rows={2} />
                </div>
              </CardContent>
            </Card>

            {/* Hardware */}
            <Card>
              <CardHeader><CardTitle className="text-base">二、硬件设施</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <ScoreInput label="球桌成色" value={inspection.tableCondition} onChange={(v) => setInspection({...inspection, tableCondition: v})} />
                <ScoreInput label="球桌品牌" value={inspection.tableBrandScore} onChange={(v) => setInspection({...inspection, tableBrandScore: v})} />
                <ScoreInput label="装修新旧" value={inspection.decorationCondition} onChange={(v) => setInspection({...inspection, decorationCondition: v})} />
                <ScoreInput label="灯光系统" value={inspection.lightingScore} onChange={(v) => setInspection({...inspection, lightingScore: v})} />
                <ScoreInput label="空调系统" value={inspection.airconScore} onChange={(v) => setInspection({...inspection, airconScore: v})} />
                <ScoreInput label="卫生间" value={inspection.restroomScore} onChange={(v) => setInspection({...inspection, restroomScore: v})} />
                <ScoreInput label="休息区" value={inspection.loungeScore} onChange={(v) => setInspection({...inspection, loungeScore: v})} />
                <ScoreInput label="吧台" value={inspection.barScore} onChange={(v) => setInspection({...inspection, barScore: v})} />
                <div>
                  <Label>硬件备注</Label>
                  <Textarea value={inspection.hardwareNotes} onChange={(e) => setInspection({...inspection, hardwareNotes: e.target.value})} className="mt-1" rows={2} />
                </div>
              </CardContent>
            </Card>

            {/* Revenue */}
            <Card>
              <CardHeader><CardTitle className="text-base">三、经营数据</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div><Label>月营收</Label><Input type="number" value={inspection.monthlyRevenue || ""} onChange={(e) => setInspection({...inspection, monthlyRevenue: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>台费收入</Label><Input type="number" value={inspection.tableFeeRevenue || ""} onChange={(e) => setInspection({...inspection, tableFeeRevenue: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>副食收入</Label><Input type="number" value={inspection.foodRevenue || ""} onChange={(e) => setInspection({...inspection, foodRevenue: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>客单价</Label><Input type="number" value={inspection.avgTicketPrice || ""} onChange={(e) => setInspection({...inspection, avgTicketPrice: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>日均客流</Label><Input type="number" value={inspection.dailyTraffic || ""} onChange={(e) => setInspection({...inspection, dailyTraffic: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>会员数</Label><Input type="number" value={inspection.memberCount || ""} onChange={(e) => setInspection({...inspection, memberCount: Number(e.target.value)})} className="mt-1" /></div>
                  <div className="col-span-2"><Label>高峰时段</Label><Input value={inspection.peakHours} onChange={(e) => setInspection({...inspection, peakHours: e.target.value})} placeholder="如：晚7-10点" className="mt-1" /></div>
                </div>
                <div className="mt-3"><Label>经营备注</Label><Textarea value={inspection.revenueNotes} onChange={(e) => setInspection({...inspection, revenueNotes: e.target.value})} className="mt-1" rows={2} /></div>
              </CardContent>
            </Card>

            {/* Cost */}
            <Card>
              <CardHeader><CardTitle className="text-base">四、成本结构</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><Label>月租金</Label><Input type="number" value={inspection.monthlyRent || ""} onChange={(e) => setInspection({...inspection, monthlyRent: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>物业费</Label><Input type="number" value={inspection.propertyFee || ""} onChange={(e) => setInspection({...inspection, propertyFee: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>人工成本</Label><Input type="number" value={inspection.laborCost || ""} onChange={(e) => setInspection({...inspection, laborCost: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>水电费</Label><Input type="number" value={inspection.utilityCost || ""} onChange={(e) => setInspection({...inspection, utilityCost: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>耗材</Label><Input type="number" value={inspection.suppliesCost || ""} onChange={(e) => setInspection({...inspection, suppliesCost: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>其他</Label><Input type="number" value={inspection.otherCost || ""} onChange={(e) => setInspection({...inspection, otherCost: Number(e.target.value)})} className="mt-1" /></div>
                </div>
                <div className="mt-3"><Label>成本备注</Label><Textarea value={inspection.costNotes} onChange={(e) => setInspection({...inspection, costNotes: e.target.value})} className="mt-1" rows={2} /></div>
              </CardContent>
            </Card>

            {/* Compliance */}
            <Card>
              <CardHeader><CardTitle className="text-base">五、合规与租约</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={inspection.bizLicense} onChange={(e) => setInspection({...inspection, bizLicense: e.target.checked})} className="h-4 w-4 rounded border-gray-300 text-primary-600" /> <span className="text-sm">营业执照</span></label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={inspection.firePermit} onChange={(e) => setInspection({...inspection, firePermit: e.target.checked})} className="h-4 w-4 rounded border-gray-300 text-primary-600" /> <span className="text-sm">消防许可</span></label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={inspection.envPermit} onChange={(e) => setInspection({...inspection, envPermit: e.target.checked})} className="h-4 w-4 rounded border-gray-300 text-primary-600" /> <span className="text-sm">环保合规</span></label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>租约剩余 (月)</Label><Input type="number" value={inspection.leaseRemainingMonths || ""} onChange={(e) => setInspection({...inspection, leaseRemainingMonths: Number(e.target.value)})} className="mt-1" /></div>
                  <div><Label>租金递增</Label><Input value={inspection.rentEscalation} onChange={(e) => setInspection({...inspection, rentEscalation: e.target.value})} placeholder="如：每年递增5%" className="mt-1" /></div>
                </div>
                <div><Label>转让限制条款</Label><Textarea value={inspection.transferRestriction} onChange={(e) => setInspection({...inspection, transferRestriction: e.target.value})} className="mt-1" rows={2} /></div>
                <div><Label>合规备注</Label><Textarea value={inspection.complianceNotes} onChange={(e) => setInspection({...inspection, complianceNotes: e.target.value})} className="mt-1" rows={2} /></div>
              </CardContent>
            </Card>

            {/* SWOT */}
            <Card>
              <CardHeader><CardTitle className="text-base">SWOT 分析</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><Label className="text-emerald-600">优势 (Strengths)</Label><Textarea value={inspection.strengths} onChange={(e) => setInspection({...inspection, strengths: e.target.value})} className="mt-1" rows={3} /></div>
                  <div><Label className="text-red-500">劣势 (Weaknesses)</Label><Textarea value={inspection.weaknesses} onChange={(e) => setInspection({...inspection, weaknesses: e.target.value})} className="mt-1" rows={3} /></div>
                  <div><Label className="text-primary-600">机会 (Opportunities)</Label><Textarea value={inspection.opportunities} onChange={(e) => setInspection({...inspection, opportunities: e.target.value})} className="mt-1" rows={3} /></div>
                  <div><Label className="text-amber-600">威胁 (Threats)</Label><Textarea value={inspection.threats} onChange={(e) => setInspection({...inspection, threats: e.target.value})} className="mt-1" rows={3} /></div>
                </div>
              </CardContent>
            </Card>

            {/* Score summary */}
            {target.inspection && (
              <Card>
                <CardHeader><CardTitle className="text-base">综合评分</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-bold text-primary-600">{target.inspection.totalScore}</div>
                    <div className="text-sm text-gray-500">/ 10分</div>
                    <Progress value={target.inspection.totalScore} max={10} className="flex-1 max-w-48" />
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setInspection(target.inspection || defaultInspection)}>重置</Button>
              <Button onClick={handleSaveInspection}>保存勘察数据</Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="finance">
          <Card>
            <CardHeader><CardTitle className="text-base">财务摘要</CardTitle></CardHeader>
            <CardContent>
              {target.inspection ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div><span className="text-gray-400">月营收</span><p className="font-medium text-lg">{formatCurrency(target.inspection.monthlyRevenue)}</p></div>
                  <div><span className="text-gray-400">月成本合计</span><p className="font-medium text-lg">{formatCurrency(target.inspection.monthlyRent + target.inspection.propertyFee + target.inspection.laborCost + target.inspection.utilityCost + target.inspection.suppliesCost + target.inspection.otherCost)}</p></div>
                  <div><span className="text-gray-400">月租赁成本</span><p className="font-medium">{formatCurrency(target.inspection.monthlyRent + target.inspection.propertyFee)}</p></div>
                  <div><span className="text-gray-400">月人工</span><p className="font-medium">{formatCurrency(target.inspection.laborCost)}</p></div>
                </div>
              ) : (
                <p className="text-sm text-gray-400">尚未录入勘察数据，请先在"勘察评估"标签页填写</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
