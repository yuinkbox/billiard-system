import { useState } from "react"
import { useAppStore } from "@/stores/app-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input, Textarea, Label } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { formatDate, generateId } from "@/lib/utils"
import { Plus, Trash2, BookOpen, FileText, Database } from "lucide-react"
import type { KnowledgeEntry } from "@/types"

export default function KnowledgePage() {
  const { knowledge, addKnowledge, updateKnowledge, deleteKnowledge, targets } = useAppStore()
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ type: "case" as KnowledgeEntry["type"], title: "", content: "", tags: "" })

  const handleAdd = () => {
    if (!form.title.trim()) return
    addKnowledge({
      id: generateId(),
      type: form.type,
      title: form.title,
      content: form.content,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
    })
    setForm({ type: "case", title: "", content: "", tags: "" })
    setShowAdd(false)
  }

  const filtered = (type: KnowledgeEntry["type"]) =>
    knowledge.filter(k => k.type === type).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const renderList = (entries: KnowledgeEntry[]) => {
    if (entries.length === 0) return <p className="text-sm text-gray-400 py-8 text-center">暂无内容</p>
    return (
      <div className="space-y-3">
        {entries.map((entry) => (
          <div key={entry.id} className="rounded-lg border border-gray-100 p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium">{entry.title}</h3>
                <p className="text-sm text-gray-500 mt-1 whitespace-pre-wrap">{entry.content}</p>
                <div className="flex items-center gap-2 mt-2">
                  {entry.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>
                  ))}
                  <span className="text-[10px] text-gray-400">{formatDate(entry.createdAt)}</span>
                </div>
              </div>
              <button onClick={() => { if (window.confirm("确定删除？")) deleteKnowledge(entry.id) }} className="text-gray-300 hover:text-red-500 cursor-pointer ml-2 flex-shrink-0">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">知识库</h1>
          <p className="text-sm text-gray-500 mt-1">案例复盘 + 合同模板 + 行业参考数据</p>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4" /> {showAdd ? "取消" : "新增条目"}
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardHeader><CardTitle className="text-base">新增知识条目</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <Label>标题</Label>
                <Input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="条目标题" className="mt-1" />
              </div>
              <div className="w-32">
                <Label>类型</Label>
                <Select options={[{ value: "case", label: "案例" }, { value: "template", label: "模板" }, { value: "reference", label: "参考数据" }]} value={form.type} onChange={(e) => setForm({...form, type: e.target.value as KnowledgeEntry["type"]})} className="mt-1" />
              </div>
            </div>
            <div>
              <Label>内容</Label>
              <Textarea value={form.content} onChange={(e) => setForm({...form, content: e.target.value})} placeholder="详细内容..." className="mt-1" rows={4} />
            </div>
            <div>
              <Label>标签（逗号分隔）</Label>
              <Input value={form.tags} onChange={(e) => setForm({...form, tags: e.target.value})} placeholder="如：铜陵,急转,商圈差" className="mt-1" />
            </div>
            <Button onClick={handleAdd}>保存到知识库</Button>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="case">
        <TabsList>
          <TabsTrigger value="case">
            <BookOpen className="h-4 w-4 mr-1" /> 案例复盘 ({filtered("case").length})
          </TabsTrigger>
          <TabsTrigger value="template">
            <FileText className="h-4 w-4 mr-1" /> 模板 ({filtered("template").length})
          </TabsTrigger>
          <TabsTrigger value="reference">
            <Database className="h-4 w-4 mr-1" /> 参考数据 ({filtered("reference").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="case">
          <Card><CardContent className="p-4">{renderList(filtered("case"))}</CardContent></Card>
        </TabsContent>
        <TabsContent value="template">
          <Card><CardContent className="p-4">{renderList(filtered("template"))}</CardContent></Card>
        </TabsContent>
        <TabsContent value="reference">
          <Card><CardContent className="p-4">{renderList(filtered("reference"))}</CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
