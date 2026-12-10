import React from 'react';
import { ProjectProvider, useProjectStore } from './hooks/useProjectStore';
import { DashboardShell } from './components/layout/DashboardShell';
import { ExecutiveOverview } from './modules/ExecutiveOverview';
import { TheoryOfChange } from './modules/TheoryOfChange';
import { ProblemIntelligence } from './modules/ProblemIntelligence';
import { BeneficiariesTerritory } from './modules/BeneficiariesTerritory';
import { BordadoSafe } from './modules/BordadoSafe';
import { IaWatch } from './modules/IaWatch';
import { LegalDefense } from './modules/LegalDefense';
import { CommunityGovernance } from './modules/CommunityGovernance';
import { FinancialIntelligence } from './modules/FinancialIntelligence';
import { MonitoringEvaluation } from './modules/MonitoringEvaluation';
import { RiskIntelligence } from './modules/RiskIntelligence';
import { StressTestingLab } from './modules/StressTestingLab';
import { ReportsAnalytics } from './modules/ReportsAnalytics';
import { SystemAdmin } from './modules/SystemAdmin';

const ModuleRouter: React.FC = () => {
  const { activeModule, loading } = useProjectStore();

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-44 bg-white border border-[#E5DDD2] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 bg-white border border-[#E5DDD2] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  switch (activeModule) {
    case 'overview':
      return <ExecutiveOverview />;
    case 'theory-of-change':
      return <TheoryOfChange />;
    case 'problem-intelligence':
      return <ProblemIntelligence />;
    case 'beneficiaries':
      return <BeneficiariesTerritory />;
    case 'bordado-safe':
      return <BordadoSafe />;
    case 'ia-watch':
      return <IaWatch />;
    case 'legal-defense':
      return <LegalDefense />;
    case 'governance':
      return <CommunityGovernance />;
    case 'finance':
      return <FinancialIntelligence />;
    case 'monitoring':
      return <MonitoringEvaluation />;
    case 'risks':
      return <RiskIntelligence />;
    case 'stress-testing':
      return <StressTestingLab />;
    case 'reports':
      return <ReportsAnalytics />;
    case 'admin':
      return <SystemAdmin />;
    default:
      return <ExecutiveOverview />;
  }
};

export default function App() {
  return (
    <ProjectProvider>
      <DashboardShell>
        <ModuleRouter />
      </DashboardShell>
    </ProjectProvider>
  );
}
