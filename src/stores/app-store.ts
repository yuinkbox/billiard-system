import { create } from 'zustand'
import type { Target, Todo, KnowledgeEntry } from '@/types'

interface AppState {
  targets: Target[]
  todos: Todo[]
  knowledge: KnowledgeEntry[]
  selectedTargetId: string | null
  compareIds: string[]
  searchQuery: string

  // Target actions
  addTarget: (target: Target) => void
  updateTarget: (id: string, data: Partial<Target>) => void
  deleteTarget: (id: string) => void
  selectTarget: (id: string | null) => void

  // Compare
  toggleCompare: (id: string) => void
  clearCompare: () => void

  // Todo actions
  addTodo: (todo: Todo) => void
  updateTodo: (id: string, data: Partial<Todo>) => void
  deleteTodo: (id: string) => void

  // Knowledge actions
  addKnowledge: (entry: KnowledgeEntry) => void
  updateKnowledge: (id: string, data: Partial<KnowledgeEntry>) => void
  deleteKnowledge: (id: string) => void

  // Search
  setSearchQuery: (query: string) => void

  // Data persistence
  exportData: () => string
  importData: (json: string) => void
}

const STORAGE_KEY = 'billiard-acquisition-data'

function loadFromStorage(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return {}
}

function saveToStorage(state: Pick<AppState, 'targets' | 'todos' | 'knowledge'>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    targets: state.targets,
    todos: state.todos,
    knowledge: state.knowledge,
  }))
}

const initial = loadFromStorage()

export const useAppStore = create<AppState>((set, get) => ({
  targets: initial.targets || [],
  todos: initial.todos || [],
  knowledge: initial.knowledge || [],
  selectedTargetId: null,
  compareIds: [],
  searchQuery: '',

  addTarget: (target) => {
    set((s) => {
      const targets = [...s.targets, target]
      saveToStorage({ ...s, targets })
      return { targets }
    })
  },
  updateTarget: (id, data) => {
    set((s) => {
      const targets = s.targets.map((t) =>
        t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
      )
      saveToStorage({ ...s, targets })
      return { targets }
    })
  },
  deleteTarget: (id) => {
    set((s) => {
      const targets = s.targets.filter((t) => t.id !== id)
      saveToStorage({ ...s, targets })
      return { targets, selectedTargetId: s.selectedTargetId === id ? null : s.selectedTargetId }
    })
  },
  selectTarget: (id) => set({ selectedTargetId: id }),

  toggleCompare: (id) => {
    set((s) => {
      const exists = s.compareIds.includes(id)
      let compareIds: string[]
      if (exists) {
        compareIds = s.compareIds.filter((x) => x !== id)
      } else {
        if (s.compareIds.length >= 3) return s
        compareIds = [...s.compareIds, id]
      }
      return { compareIds }
    })
  },
  clearCompare: () => set({ compareIds: [] }),

  addTodo: (todo) => {
    set((s) => {
      const todos = [...s.todos, todo]
      saveToStorage({ ...s, todos })
      return { todos }
    })
  },
  updateTodo: (id, data) => {
    set((s) => {
      const todos = s.todos.map((t) => (t.id === id ? { ...t, ...data } : t))
      saveToStorage({ ...s, todos })
      return { todos }
    })
  },
  deleteTodo: (id) => {
    set((s) => {
      const todos = s.todos.filter((t) => t.id !== id)
      saveToStorage({ ...s, todos })
      return { todos }
    })
  },

  addKnowledge: (entry) => {
    set((s) => {
      const knowledge = [...s.knowledge, entry]
      saveToStorage({ ...s, knowledge })
      return { knowledge }
    })
  },
  updateKnowledge: (id, data) => {
    set((s) => {
      const knowledge = s.knowledge.map((k) => (k.id === id ? { ...k, ...data } : k))
      saveToStorage({ ...s, knowledge })
      return { knowledge }
    })
  },
  deleteKnowledge: (id) => {
    set((s) => {
      const knowledge = s.knowledge.filter((k) => k.id !== id)
      saveToStorage({ ...s, knowledge })
      return { knowledge }
    })
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  exportData: () => {
    const s = get()
    return JSON.stringify({ targets: s.targets, todos: s.todos, knowledge: s.knowledge }, null, 2)
  },
  importData: (json) => {
    try {
      const data = JSON.parse(json)
      set((s) => {
        const targets = data.targets || []
        const todos = data.todos || []
        const knowledge = data.knowledge || []
        saveToStorage({ ...s, targets, todos, knowledge })
        return { targets, todos, knowledge }
      })
    } catch { /* ignore */ }
  },
}))
