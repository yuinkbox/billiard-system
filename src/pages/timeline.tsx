import { useState, useMemo } from "react"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input, Label } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/misc"
import { formatDate, generateId } from "@/lib/utils"
import { Plus, Trash2, Calendar, CheckCircle2, Circle, Clock, GanttChart } from "lucide-react"
import type { Milestone, Todo } from "@/types"

const statusColors: Record<string, string> = {
  lead: "#9ca3af", inspecting: "#3b82f6", evaluating: "#f59e0b",
  negotiating: "#f97316", signed: "#10b981", completed: "#059669", abandoned: "#ef4444",
}

export default function TimelinePage() {
  const { targets, todos, updateTarget, addTodo, updateTodo, deleteTodo } = useAppStore()
  const [newTodoText, setNewTodoText] = useState("")
  const [newTodoTarget, setNewTodoTarget] = useState("")
  const [newTodoPriority, setNewTodoPriority] = useState<"high" | "medium" | "low">("medium")
  const [newTodoDueDate, setNewTodoDueDate] = useState("")

  const activeTargets = useMemo(() => {
    return targets.filter(t => !["completed", "abandoned"].includes(t.status))
      .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())
  }, [targets])

  const handleAddTodo = () => {
    if (!newTodoText.trim()) return
    addTodo({
      id: generateId(),
      targetId: newTodoTarget || null,
      text: newTodoText,
      priority: newTodoPriority,
      dueDate: newTodoDueDate || null,
      completed: false,
      createdAt: new Date().toISOString(),
    })
    setNewTodoText("")
    setNewTodoDueDate("")
  }

  const handleAddMilestone = (targetId: string) => {
    const ms: Milestone = {
      id: generateId(),
      targetId,
      name: "新里程碑",
      date: new Date().toISOString().slice(0, 10),
      completed: false,
      notes: "",
    }
    const target = targets.find(t => t.id === targetId)
    if (target) {
      updateTarget(targetId, { milestones: [...(target.milestones || []), ms] })
    }
  }

  const handleUpdateMilestone = (targetId: string, msId: string, data: Partial<Milestone>) => {
    const target = targets.find(t => t.id === targetId)
    if (target) {
      const milestones = (target.milestones || []).map(m => m.id === msId ? { ...m, ...data } : m)
      updateTarget(targetId, { milestones })
    }
  }

  const handleDeleteMilestone = (targetId: string, msId: string) => {
    const target = targets.find(t => t.id === targetId)
    if (target) {
      updateTarget(targetId, { milestones: (target.milestones || []).filter(m => m.id !== msId) })
    }
  }

  const allDates = useMemo(() => {
    const dates = new Set<string>()
    activeTargets.forEach(t => {
      if (t.createdAt) dates.add(t.createdAt.slice(0, 10))
      if (t.updatedAt) dates.add(t.updatedAt.slice(0, 10))
      t.milestones?.forEach(m => dates.add(m.date))
    })
    todos.forEach(t => t.dueDate && dates.add(t.dueDate))
    const sorted = Array.from(dates).sort()
    if (sorted.length < 5) {
      const today = new Date()
      for (let i = -2; i <= 10; i++) {
        const d = new Date(today)
        d.setDate(d.getDate() + i)
        sorted.push(d.toISOString().slice(0, 10))
      }
    }
    return [...new Set(sorted)].sort()
  }, [activeTargets, todos])

  const minDate = allDates[0] || ""
  const maxDate = allDates[allDates.length - 1] || ""

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-gray-900">进度管理</h1>
        <p className="text-sm text-gray-500 mt-1">甘特图 + 里程碑 + 待办事项</p>
      </div>

      {/* Gantt chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GanttChart className="h-4 w-4" /> 收购进度总览
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {activeTargets.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">暂无活跃标的</p>
          ) : (
            <div className="min-w-[600px]">
              {/* Header row with dates */}
              <div className="flex mb-2 pl-44">
                {allDates.map((d, i) => (
                  <div key={d} className="flex-1 text-center">
                    <span className="text-[10px] text-gray-400">
                      {i === 0 || new Date(d).getDate() === 1 || i % 5 === 0 ? d.slice(5) : ""}
                    </span>
                  </div>
                ))}
              </div>

              {/* Target rows */}
              {activeTargets.map((t) => (
                <div key={t.id} className="flex items-center group hover:bg-gray-50 rounded">
                  <div className="w-44 flex-shrink-0 pr-2 py-2">
                    <p className="text-xs font-medium truncate">{t.name}</p>
                    <Badge variant="outline" className="text-[10px]">{t.status}</Badge>
                  </div>
                  <div className="flex-1 relative h-8 flex items-center">
                    {allDates.map((d) => {
                      let fill = "transparent"
                      if (t.createdAt?.slice(0, 10) === d) fill = "#d1d5db"
                      if (t.inspection?.inspectedAt?.slice(0, 10) === d) fill = "#3b82f6"
                      if (t.status === "signed" && d >= t.updatedAt?.slice(0, 10)) fill = "#10b981"
                      t.milestones?.forEach(m => {
                        if (m.date === d) fill = m.completed ? "#10b981" : "#f59e0b"
                      })
                      return (
                        <div key={d} className="flex-1 flex items-center justify-center">
                          {fill !== "transparent" && (
                            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: fill }} title={d} />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Milestones + Todos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Milestones */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" /> 里程碑
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeTargets.map((t) => (
              <div key={t.id} className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">{t.name}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleAddMilestone(t.id)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                {(t.milestones || []).length === 0 ? (
                  <p className="text-xs text-gray-400 ml-4">暂无里程碑</p>
                ) : (
                  (t.milestones || []).map((m) => (
                    <div key={m.id} className="flex items-center gap-2 ml-4 py-1">
                      <button onClick={() => handleUpdateMilestone(t.id, m.id, { completed: !m.completed })} className="cursor-pointer">
                        {m.completed ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4 text-gray-300" />}
                      </button>
                      <input
                        className={`flex-1 text-xs bg-transparent border-b border-transparent hover:border-gray-200 focus:border-primary-400 outline-none ${m.completed ? "line-through text-gray-400" : ""}`}
                        value={m.name}
                        onChange={(e) => handleUpdateMilestone(t.id, m.id, { name: e.target.value })}
                      />
                      <input
                        type="date"
                        className="text-[10px] bg-transparent border border-gray-100 rounded px-1"
                        value={m.date}
                        onChange={(e) => handleUpdateMilestone(t.id, m.id, { date: e.target.value })}
                      />
                      <button onClick={() => handleDeleteMilestone(t.id, m.id)} className="text-gray-300 hover:text-red-500 cursor-pointer">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Todos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" /> 待办事项 ({todos.filter(t => !t.completed).length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Add new todo */}
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="新增待办..."
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTodo()}
                className="flex-1 h-8 text-sm"
              />
              <select
                value={newTodoPriority}
                onChange={(e) => setNewTodoPriority(e.target.value as "high" | "medium" | "low")}
                className="h-8 w-20 text-xs border border-gray-200 rounded-lg px-1 cursor-pointer"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
              <Input
                type="date"
                value={newTodoDueDate}
                onChange={(e) => setNewTodoDueDate(e.target.value)}
                className="h-8 w-32 text-xs"
              />
              <Button size="sm" onClick={handleAddTodo}><Plus className="h-4 w-4" /></Button>
            </div>

            {/* Todo list */}
            {todos.sort((a, b) => {
              if (a.completed !== b.completed) return a.completed ? 1 : -1
              if (a.priority !== b.priority) {
                const order = { high: 0, medium: 1, low: 2 }
                return order[a.priority] - order[b.priority]
              }
              return 0
            }).map((todo) => (
              <div key={todo.id} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => updateTodo(todo.id, { completed: !todo.completed })}
                  className="h-4 w-4 rounded border-gray-300 cursor-pointer flex-shrink-0"
                />
                <span className={`flex-1 text-sm ${todo.completed ? "line-through text-gray-400" : ""}`}>
                  {todo.text}
                </span>
                <Badge variant={
                  todo.priority === "high" ? "destructive" : todo.priority === "medium" ? "warning" : "secondary"
                } className="text-[10px]">
                  {todo.priority === "high" ? "高" : todo.priority === "medium" ? "中" : "低"}
                </Badge>
                {todo.dueDate && (
                  <span className={`text-[10px] ${!todo.completed && new Date(todo.dueDate) < new Date() ? "text-red-500" : "text-gray-400"}`}>
                    {formatDate(todo.dueDate)}
                  </span>
                )}
                <button onClick={() => deleteTodo(todo.id)} className="text-gray-300 hover:text-red-500 cursor-pointer">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
