import { useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/misc"
import { formatCurrency, formatDate } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts"
import { Target, TrendingUp, FileCheck, Clock, AlertTriangle, ArrowRight } from "lucide-react"
import type { TargetStatus } from "@/types"

const statusLabel: Record<TargetStatus, string> = {
  lead: "线索", inspecting: "勘察中", evaluating: "评估中",
  negotiating: "谈判中", signed: "已签约", completed: "已完成", abandoned: "已放弃",
}

const statusVariant: Record<TargetStatus, "default" | "secondary" | "warning" | "success" | "destructive"> = {
  lead: "secondary", inspecting: "default", evaluating: "warning",
  negotiating: "warning", signed: "success", completed: "success", abandoned: "destructive",
}

const STAT_COLORS = ["#1088e9", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#6b7280"]

export default function DashboardPage() {
  const navigate = useNavigate()
  const { targets, todos } = useAppStore()

  const stats = useMemo(() => {
    const active = targets.filter(t => !["completed", "abandoned"].includes(t.status))
    const signed = targets.filter(t => t.status === "signed" || t.status === "completed")
    const totalInvestment = signed.reduce((sum, t) => sum + t.askingPrice, 0)
    const overdueTodos = todos.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date())
    return { total: targets.length, active: active.length, signed: signed.length, totalInvestment, overdueTodos }
  }, [targets, todos])

  const statusData = useMemo(() => {
    const map = new Map<TargetStatus, number>()
    targets.forEach(t => map.set(t.status, (map.get(t.status) || 0) + 1))
    return Array.from(map.entries()).map(([status, count]) => ({
      name: statusLabel[status], value: count, status
    }))
  }, [targets])

  const priceData = useMemo(() => {
    return targets.filter(t => !["completed", "abandoned"].includes(t.status))
      .sort((a, b) => b.askingPrice - a.askingPrice)
      .slice(0, 6)
      .map(t => ({ name: t.name.length > 6 ? t.name.slice(0, 6) + "..." : t.name, price: t.askingPrice / 10000 }))
  }, [targets])

  const recentTargets = useMemo(() => {
    return [...targets].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5)
  }, [targets])

  const upcomingTodos = useMemo(() => {
    return todos.filter(t => !t.completed).sort((a, b) => {
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    }).slice(0, 5)
  }, [todos])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-gray-900">仪表盘</h1>
        <p className="text-sm text-gray-500 mt-1">球房收购项目总览</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
              <Target className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">标的总数</p>
              <p className="text-xl font-medium">{stats.total}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
              <TrendingUp className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">活跃标的</p>
              <p className="text-xl font-medium">{stats.active}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50">
              <FileCheck className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">已签约</p>
              <p className="text-xl font-medium">{stats.signed}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50">
              <span className="text-lg font-bold text-violet-600">¥</span>
            </div>
            <div>
              <p className="text-xs text-gray-500">预计总投入</p>
              <p className="text-xl font-medium">{stats.totalInvestment > 0 ? formatCurrency(stats.totalInvestment) : "--"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-xs text-gray-500">逾期待办</p>
              <p className="text-xl font-medium">{stats.overdueTodos.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">标的状态分布</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {targets.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-400">暂无数据</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} ${value}`}>
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={STAT_COLORS[i % STAT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">活跃标的报价排名（万元）</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {priceData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-400">暂无活跃标的</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priceData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" fontSize={12} />
                  <YAxis type="category" dataKey="name" width={80} fontSize={12} />
                  <Tooltip formatter={(v: number) => [`${v}万元`, "转让报价"]} />
                  <Bar dataKey="price" fill="#1088e9" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent targets + Todos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">最近更新标的</CardTitle>
            <button onClick={() => navigate("/targets")} className="text-xs text-primary-600 hover:underline cursor-pointer">
              查看全部
            </button>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentTargets.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">暂无标的，去"标的池管理"添加第一个吧</p>
            ) : (
              recentTargets.map((t) => (
                <div key={t.id} onClick={() => navigate(`/targets/${t.id}`)} className="flex items-center justify-between rounded-lg p-2 hover:bg-gray-50 cursor-pointer transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-primary-50 text-primary-700 text-xs font-medium flex-shrink-0">
                      {t.name.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{t.name}</p>
                      <p className="text-xs text-gray-400">{formatDate(t.updatedAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant={statusVariant[t.status]}>{statusLabel[t.status]}</Badge>
                    <span className="text-sm font-medium">{formatCurrency(t.askingPrice)}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">待办提醒</CardTitle>
            <div className="flex items-center gap-2">
              {stats.overdueTodos.length > 0 && (
                <Badge variant="destructive">{stats.overdueTodos.length} 逾期</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingTodos.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">暂无待办事项</p>
            ) : (
              upcomingTodos.map((todo) => {
                const overdue = todo.dueDate && new Date(todo.dueDate) < new Date()
                const relatedTarget = todo.targetId ? targets.find(t => t.id === todo.targetId) : null
                return (
                  <div key={todo.id} className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-50">
                    <div className={`flex h-6 w-6 items-center justify-center rounded flex-shrink-0 ${overdue ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500"}`}>
                      <Clock className="h-3 w-3" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm truncate">{todo.text}</p>
                      <p className="text-xs text-gray-400">
                        {relatedTarget ? `${relatedTarget.name} · ` : ""}
                        {todo.dueDate ? formatDate(todo.dueDate) : "无截止日期"}
                        {overdue && <span className="text-red-500 ml-2">已逾期</span>}
                      </p>
                    </div>
                    <Badge variant={todo.priority === "high" ? "destructive" : todo.priority === "medium" ? "warning" : "secondary"}>
                      {todo.priority === "high" ? "高" : todo.priority === "medium" ? "中" : "低"}
                    </Badge>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
