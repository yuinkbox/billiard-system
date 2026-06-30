export type TargetStatus =
  | 'lead'          // 线索
  | 'inspecting'    // 勘察中
  | 'evaluating'    // 评估中
  | 'negotiating'   // 谈判中
  | 'signed'        // 已签约
  | 'completed'     // 已完成（交接完毕）
  | 'abandoned'     // 已放弃

export type BusinessDistrict = 'premium' | 'mid' | 'low'
export type DecorationLevel = 'high' | 'mid' | 'low'
export type RiskLevel = 'high' | 'medium' | 'low'

export interface Target {
  id: string
  name: string
  address: string
  area: number              // 面积 m²
  tables: number            // 球桌数量
  tableBrands: string       // 球桌品牌描述
  askingPrice: number       // 转让报价
  contactName: string
  contactPhone: string
  status: TargetStatus
  source: string            // 线索来源
  district: BusinessDistrict
  decoration: DecorationLevel
  isUrgent: boolean         // 是否急转
  notes: string
  createdAt: string
  updatedAt: string

  // Inspection data
  inspection?: Inspection

  // Due diligence
  dueDiligence?: DueDiligence

  // Timeline milestones
  milestones?: Milestone[]
}

export interface Inspection {
  // 位置商圈
  locationScore: number
  footTraffic: number
  transportAccess: number
  parkingScore: number
  competitorsNearby: number
  visibilityScore: number
  locationNotes: string

  // 硬件设施
  tableCondition: number
  tableBrandScore: number
  decorationCondition: number
  lightingScore: number
  airconScore: number
  restroomScore: number
  loungeScore: number
  barScore: number
  hardwareNotes: string

  // 经营数据
  monthlyRevenue: number
  tableFeeRevenue: number
  foodRevenue: number
  avgTicketPrice: number
  dailyTraffic: number
  peakHours: string
  memberCount: number
  revenueNotes: string

  // 成本结构
  monthlyRent: number
  propertyFee: number
  laborCost: number
  utilityCost: number
  suppliesCost: number
  otherCost: number
  costNotes: string

  // 合规租赁
  bizLicense: boolean
  firePermit: boolean
  envPermit: boolean
  leaseRemainingMonths: number
  rentEscalation: string
  transferRestriction: string
  complianceNotes: string

  // SWOT
  strengths: string
  weaknesses: string
  opportunities: string
  threats: string

  // Analysis
  totalScore: number
  swotSummary: string
  inspectedAt: string
}

export interface DueDiligence {
  items: DueDiligenceItem[]
  contractCheck: ContractCheck
  risks: Risk[]
  attachments: Attachment[]
  progress: number
}

export interface DueDiligenceItem {
  id: string
  category: string
  name: string
  checked: boolean
  notes: string
}

export interface ContractCheck {
  priceTerms: string
  paymentSchedule: string
  closingConditions: string
  breachPenalties: string
  transitionArrangement: string
  otherTerms: string
}

export interface Risk {
  id: string
  level: RiskLevel
  description: string
  mitigation: string
}

export interface Attachment {
  id: string
  name: string
  type: 'contract' | 'lease' | 'license' | 'other'
  url: string
  uploadedAt: string
}

export interface Milestone {
  id: string
  targetId: string
  name: string
  date: string
  completed: boolean
  notes: string
}

export interface Todo {
  id: string
  targetId: string | null
  text: string
  priority: 'high' | 'medium' | 'low'
  dueDate: string | null
  completed: boolean
  createdAt: string
}

export interface KnowledgeEntry {
  id: string
  type: 'case' | 'template' | 'reference'
  title: string
  content: string
  tags: string[]
  createdAt: string
}

export interface FinanceData {
  targetId: string
  transferFee: number
  depositRefund: number
  renovationBudget: number
  workingCapital: number
  agencyFee: number
  estimatedMonthlyRevenue: number
  estimatedMonthlyCost: number
  optimisticRevenueRatio: number   // e.g. 1.2 = 120%
  pessimisticRevenueRatio: number  // e.g. 0.8 = 80%
}
