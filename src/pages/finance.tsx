import { useState, useMemo } from "react"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input, Label } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Separator } from "@/components/ui/misc"
import { formatCurrency } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Calculator, TrendingUp, Clock, AlertTriangle } from "lucide-react"

export default function FinancePage() {
  const { targets } = useAppStore()
  const [selectedTargetId, setSelectedTargetId] = useState<string>("")
  const selected = targets.find(t => t.id === selectedTargetId)

  const [params, setParams] = useState({
    transferFee: 730000, depositRefund: 91000, renovationBudget: 60000,
    workingCapital: 38000, agencyFee: 0,
    monthlyRevenue: 120000, monthlyCost: 95000,
    optimisticRatio: 1.2, pessimisticRatio: 0.8,
  })

  // Auto-fill from selected target
  const handleSelectTarget = (id: string) => {
    setSelectedTargetId(id)
    const t = targets.find(x => x.id === id)
    if (t) {
      setParams(p => ({
        ...p,
        transferFee: t.askingPrice,
        depositRefund: t.inspection?.monthlyRent ? t.inspection.monthlyRent * 3 : p.depositRefund,
        monthlyRevenue: t.inspection?.monthlyRevenue || p.monthlyRevenue,
        monthlyCost: t.inspection
          ? t.inspection.monthlyRent + t.inspection.propertyFee + t.inspection.laborCost + t.inspection.utilityCost + t.inspection.suppliesCost + t.inspection.otherCost
          : p.monthlyCost,
      }))
    }
  }

  const analysis = useMemo(() => {
    const totalInvestment = params.transferFee + params.depositRefund + params.renovationBudget + params.workingCapital + params.agencyFee
    const monthlyProfit = params.monthlyRevenue - params.monthlyCost
    const annualProfit = monthlyProfit * 12
    const paybackMonths = monthlyProfit > 0 ? Math.ceil(totalInvestment / monthlyProfit) : Infinity

    const optRevenue = params.monthlyRevenue * params.optimisticRatio
    const pesRevenue = params.monthlyRevenue * params.pessimisticRatio
    const optProfit = optRevenue - params.monthlyCost
    const pesProfit = pesRevenue - params.monthlyCost
    const optPayback = optProfit > 0 ? Math.ceil(totalInvestment / optProfit) : Infinity
    const pesPayback = pesProfit > 0 ? Math.ceil(totalInvestment / pesProfit) : Infinity

    // New opening estimate
    const newOpenCost = params.transferFee * 1.8
    const savings = newOpenCost - totalInvestment

    return { totalInvestment, monthlyProfit, annualProfit, paybackMonths, optProfit, optPayback, pesProfit, pesPayback, newOpenCost, savings }
  }, [params])

  const scenarioData = [
    { name: "乐观 (" + (params.optimisticRatio * 100) + "%)", 月净利润: analysis.optProfit, 回本周期: analysis.optPayback === Infinity ? 0 : analysis.optPayback },
    { name: "基准", 月净利润: analysis.monthlyProfit, 回本周期: analysis.paybackMonths === Infinity ? 0 : analysis.paybackMonths },
    { name: "悲观 (" + (params.pessimisticRatio * 100) + "%)", 月净利润: analysis.pesProfit, 回本周期: analysis.pesPayback === Infinity ? 0 : analysis.pesPayback },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-gray-900">财务分析</h1>
        <p className="text-sm text-gray-500 mt-1">收购总投入计算 + 盈利预测 + 敏感性分析</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Calculator className="h-4 w-4" /> 参数设置</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>从已有标的导入（可选）</Label>
              <Select
                options={[{ value: "", label: "手动填写参数" }, ...targets.map(t => ({ value: t.id, label: t.name }))]}
                value={selectedTargetId}
                onChange={(e) => handleSelectTarget(e.target.value)}
                className="mt-1"
              />
            </div>
            <Separator />
            <p className="text-xs font-medium text-gray-500">一、投入成本</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>转让费</Label><Input type="number" value={params.transferFee} onChange={(e) => setParams({...params, transferFee: Number(e.target.value)})} className="mt-1" /></div>
              <div><Label>押金退还</Label><Input type="number" value={params.depositRefund} onChange={(e) => setParams({...params, depositRefund: Number(e.target.value)})} className="mt-1" /></div>
              <div><Label>改装预算</Label><Input type="number" value={params.renovationBudget} onChange={(e) => setParams({...params, renovationBudget: Number(e.target.value)})} className="mt-1" /></div>
              <div><Label>流动资金</Label><Input type="number" value={params.workingCapital} onChange={(e) => setParams({...params, workingCapital: Number(e.target.value)})} className="mt-1" /></div>
              <div><Label>中介费</Label><Input type="number" value={params.agencyFee} onChange={(e) => setParams({...params, agencyFee: Number(e.target.value)})} className="mt-1" /></div>
            </div>

            <Separator />
            <p className="text-xs font-medium text-gray-500">二、经营预测</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>预估月营收</Label><Input type="number" value={params.monthlyRevenue} onChange={(e) => setParams({...params, monthlyRevenue: Number(e.target.value)})} className="mt-1" /></div>
              <div><Label>预估月成本</Label><Input type="number" value={params.monthlyCost} onChange={(e) => setParams({...params, monthlyCost: Number(e.target.value)})} className="mt-1" /></div>
            </div>

            <Separator />
            <p className="text-xs font-medium text-gray-500">三、敏感性参数</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>乐观系数</Label><Input type="number" step="0.1" min="1" max="2" value={params.optimisticRatio} onChange={(e) => setParams({...params, optimisticRatio: Number(e.target.value)})} className="mt-1" /></div>
              <div><Label>悲观系数</Label><Input type="number" step="0.1" min="0" max="1" value={params.pessimisticRatio} onChange={(e) => setParams({...params, pessimisticRatio: Number(e.target.value)})} className="mt-1" /></div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">收购总投入</CardTitle></CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary-600">{formatCurrency(analysis.totalInvestment)}</p>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-gray-500">
                <div className="flex justify-between bg-gray-50 rounded p-2"><span>转让费</span><span className="font-medium text-gray-700">{formatCurrency(params.transferFee)}</span></div>
                <div className="flex justify-between bg-gray-50 rounded p-2"><span>押金退还</span><span className="font-medium text-gray-700">{formatCurrency(params.depositRefund)}</span></div>
                <div className="flex justify-between bg-gray-50 rounded p-2"><span>改装</span><span className="font-medium text-gray-700">{formatCurrency(params.renovationBudget)}</span></div>
                <div className="flex justify-between bg-gray-50 rounded p-2"><span>流动资金</span><span className="font-medium text-gray-700">{formatCurrency(params.workingCapital)}</span></div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                  <span className="text-xs text-gray-400">月净利润</span>
                </div>
                <p className={`text-xl font-bold ${analysis.monthlyProfit > 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {formatCurrency(analysis.monthlyProfit)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="h-4 w-4 text-primary-500" />
                  <span className="text-xs text-gray-400">回本周期</span>
                </div>
                <p className="text-xl font-bold text-primary-600">
                  {analysis.paybackMonths === Infinity ? "--" : `${analysis.paybackMonths} 个月`}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span className="text-xs text-gray-400">年净利润</span>
                </div>
                <p className={`text-xl font-bold ${analysis.annualProfit > 0 ? "text-amber-600" : "text-red-500"}`}>
                  {formatCurrency(analysis.annualProfit)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Scenario chart */}
      <Card>
        <CardHeader><CardTitle className="text-base">三场景敏感性分析</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scenarioData} margin={{ top: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis yAxisId="left" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" fontSize={12} />
              <Tooltip formatter={(v: number, name: string) => [name === "月净利润" ? formatCurrency(v) : `${v}个月`, name]} />
              <Legend />
              <Bar yAxisId="left" dataKey="月净利润" fill="#1088e9" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="回本周期" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Acquisition vs New */}
      <Card>
        <CardHeader><CardTitle className="text-base">收购 vs 新开对比</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg bg-emerald-50 p-4">
              <p className="text-xs text-emerald-600 font-medium mb-1">收购总投入</p>
              <p className="text-2xl font-bold text-emerald-700">{formatCurrency(analysis.totalInvestment)}</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500 font-medium mb-1">预估新开投入</p>
              <p className="text-2xl font-bold text-gray-700">{formatCurrency(analysis.newOpenCost)}</p>
            </div>
            <div className="rounded-lg bg-primary-50 p-4">
              <p className="text-xs text-primary-600 font-medium mb-1">收购节省</p>
              <p className="text-2xl font-bold text-primary-700">{formatCurrency(analysis.savings)}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">注：新开投入估算是基于收购价的1.8倍粗略估算，仅供参考</p>
        </CardContent>
      </Card>
    </div>
  )
}
