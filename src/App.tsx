import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "@/components/layout/layout"
import DashboardPage from "@/pages/dashboard"
import TargetsPage from "@/pages/targets"
import TargetDetailPage from "@/pages/target-detail"
import InspectionPage from "@/pages/inspection"
import FinancePage from "@/pages/finance"
import DueDiligencePage from "@/pages/duediligence"
import TimelinePage from "@/pages/timeline"
import KnowledgePage from "@/pages/knowledge"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="targets" element={<TargetsPage />} />
          <Route path="targets/:id" element={<TargetDetailPage />} />
          <Route path="inspection" element={<InspectionPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="duediligence" element={<DueDiligencePage />} />
          <Route path="timeline" element={<TimelinePage />} />
          <Route path="knowledge" element={<KnowledgePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
