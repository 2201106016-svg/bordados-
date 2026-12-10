import type {
  ProjectDataset,
  RiskItem,
  StressTestResult,
  UserRole,
} from '../types/pdh';

async function apiRequest<T>(
  url: string,
  role: UserRole,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-pdh-role': role,
      ...(options?.headers ?? {}),
    },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || `Error HTTP ${res.status}`);
  }
  return payload as T;
}

export const pdhApi = {
  getDataset: (role: UserRole) => apiRequest<ProjectDataset>('/api/dataset', role),

  createDesign: (
    role: UserRole,
    body: {
      title: string;
      community: string;
      technique: string;
      hasCompleteEvidence: boolean;
      qrNfcGenerated: boolean;
      communityValidated: boolean;
      isTestRecord: boolean;
      batchCount?: number;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/designs', role, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  createAlert: (
    role: UserRole,
    body: {
      designCode: string;
      platform: string;
      similarityScore: number;
      listedPriceMxn: number;
      isSimulated?: boolean;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/alerts', role, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  verifyAlert: (
    role: UserRole,
    alertId: string,
    humanVerification: 'pendiente' | 'plagio_confirmado' | 'falso_positivo',
    evidencePackReady = true
  ) =>
    apiRequest<{ dataset: ProjectDataset }>(`/api/alerts/${alertId}/verify`, role, {
      method: 'PATCH',
      body: JSON.stringify({ humanVerification, evidencePackReady }),
    }),

  createLegalCase: (
    role: UserRole,
    body: {
      title: string;
      jurisdiction: string;
      linkedDesignCode: string;
      linkedAlertId: string;
      legalCostMxn: number;
      communityVetoApproved: boolean;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/legal-cases', role, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateLegalCase: (
    role: UserRole,
    caseId: string,
    body: {
      stage?: string;
      communityVetoApproved?: boolean;
      productsRemoved?: number;
      reparationsMxn?: number;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>(`/api/legal-cases/${caseId}`, role, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  updateGovernanceDecision: (
    role: UserRole,
    decisionId: string,
    body: {
      vetoStatus: string;
      quorumParticipants: number;
      assemblyDate: string;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>(`/api/governance/${decisionId}`, role, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  updateGuardianasCount: (role: UserRole, count: number | null) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/governance/guardianas', role, {
      method: 'POST',
      body: JSON.stringify({ count }),
    }),

  updateFinance: (
    role: UserRole,
    body: {
      confirmedFundingMxn: number;
      receivedMxn: number;
      exercisedMxn: number;
      committedMxn: number;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/finance', role, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  captureIndicator: (
    role: UserRole,
    indicatorId: string,
    body: {
      periodType: 'Mensual' | 'Trimestral' | 'Anual';
      periodLabel: string;
      value: number | null;
      status: string;
      notes: string;
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>(
      `/api/indicators/${indicatorId}/capture`,
      role,
      {
        method: 'POST',
        body: JSON.stringify(body),
      }
    ),

  updateRisk: (
    role: UserRole,
    riskId: string,
    body: {
      probability: number;
      impact: number;
      mitigation: string;
      state: RiskItem['state'];
    }
  ) =>
    apiRequest<{ dataset: ProjectDataset }>(`/api/risks/${riskId}`, role, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  saveStressRun: (role: UserRole, run: StressTestResult) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/stress-runs', role, {
      method: 'POST',
      body: JSON.stringify(run),
    }),

  createSnapshot: (role: UserRole, label: string) =>
    apiRequest<{ dataset: ProjectDataset }>('/api/snapshots', role, {
      method: 'POST',
      body: JSON.stringify({ label }),
    }),

  restoreSnapshot: (role: UserRole, snapshotId: string) =>
    apiRequest<{ dataset: ProjectDataset }>(
      `/api/snapshots/${snapshotId}/restore`,
      role,
      { method: 'POST' }
    ),
};
