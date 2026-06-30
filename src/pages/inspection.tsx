import { useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/misc"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Search, ArrowRight, Star } from "lucide-react"
import type { Target } from "@/types"

export default function InspectionPage() {
  const navigate = useNavigate()
  const { targets } = useAppStore()

  const inspectableTargets = useMemo(() => {
    return targets.filter(t => !["completed", "abandoned"].includes(t.status))
      .sort((a, b) => {
        const aScore = a.inspection?.totalScore || 0
        const bScore = b.inspection?.totalScore || 0
        return bScore - aScore
      })
  }, [targets])

  const scoredTargets = useMemo(() => {
    return inspectableTargets.filter(t => t.inspection).sort((a, b) => (b.inspection?.totalScore || 0) - (a.inspection?.totalScore || 0))
  }, [inspectableTargets])

  const notScoredCount = targets.filter(t => !["completed", "abandoned"].includes(t.status) && !t.inspection).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-gray-900">勘察评估</h1>
        <p className="text-sm text-gray-500 mt-1">
          共 {inspectableTargets.length} 个待评估标的，{scoredTargets.length} 个已完成勘察，{notScoredCount} 个待勘察
        </p>
      </div>

      {/* Score ranking */}
      {scoredTargets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">综合评分排名</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {scoredTargets.map((t, idx) => (
              <div key={t.id} className="flex items-center gap-3 rounded-lg p-2 hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/targets/${t.id}`)}>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium ${idx === 0 ? "bg-amber-50 text-amber-600" : idx === 1 ? "bg-gray-100 text-gray-500" : idx === 2 ? "bg-orange-50 text-orange-600" : "bg-gray-50 text-gray-400"}`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{t.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Progress value={t.inspection?.totalScore || 0} max={10} className="w-24" />
                    <span className="text-xs text-gray-500">{t.inspection?.totalScore}/10</span>
                  </div>
                </div>
                <Badge variant="outline">{formatCurrency(t.askingPrice)}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* All targets list */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">所有待评估标的</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {inspectableTargets.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">暂无标的，先去"标的池管理"添加</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500">
                  <th className="p-3">名称</th>
                  <th className="p-3">状态</th>
                  <th className="p-3">勘察时间</th>
                  <th className="p-3">评分</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {inspectableTargets.map((t) => (
                  <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer" onClick={() => navigate(`/targets/${t.id}`)}>
                    <td className="p-3">
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-gray-400">{t.address}</p>
                    </td>
                    <td className="p-3">
                      {t.inspection ? <Badge variant="success">已勘察</Badge> : <Badge variant="warning">待勘察</Badge>}
                    </td>
                    <td className="p-3 text-sm text-gray-500">{t.inspection?.inspectedAt ? formatDate(t.inspection.inspectedAt) : "--"}</td>
                    <td className="p-3">
                      {t.inspection ? (
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                          <span className="text-sm font-medium">{t.inspection.totalScore}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">未评分</span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <Button variant="ghost" size="sm">
                        {t.inspection ? "编辑勘察" : "开始勘察"} <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
