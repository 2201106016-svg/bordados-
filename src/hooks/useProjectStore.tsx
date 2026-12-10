import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_DATASET } from '../data/pdfTruth';
import { pdhApi } from '../services/api';
import type {
  ModuleId,
  ProjectDataset,
  ProjectPeriod,
  UserRole,
} from '../types/pdh';

interface ProjectContextValue {
  dataset: ProjectDataset;
  loading: boolean;
  error: string | null;
  toastMessage: string | null;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  period: ProjectPeriod;
  setPeriod: (p: ProjectPeriod) => void;
  role: UserRole;
  setRole: (r: UserRole) => void;
  localityFilter: string;
  setLocalityFilter: (loc: string) => void;
  refreshDataset: () => Promise<void>;
  applyDataset: (next: ProjectDataset, feedback?: string) => void;
  notifyError: (msg: string) => void;
  clearToast: () => void;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [dataset, setDataset] = useState<ProjectDataset>(INITIAL_DATASET);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [period, setPeriod] = useState<ProjectPeriod>('acumulado');
  const [role, setRole] = useState<UserRole>('Coordinador');
  const [localityFilter, setLocalityFilter] = useState<string>('todas');

  const refreshDataset = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await pdhApi.getDataset(role);
      setDataset(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con la API del proyecto.'
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    refreshDataset();
  }, [refreshDataset]);

  const applyDataset = useCallback((next: ProjectDataset, feedback?: string) => {
    setDataset(next);
    setError(null);
    if (feedback) {
      setToastMessage(feedback);
      setTimeout(() => setToastMessage(null), 4000);
    }
  }, []);

  const notifyError = useCallback((msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 6000);
  }, []);

  const clearToast = useCallback(() => setToastMessage(null), []);

  return (
    <ProjectContext.Provider
      value={{
        dataset,
        loading,
        error,
        toastMessage,
        activeModule,
        setActiveModule,
        period,
        setPeriod,
        role,
        setRole,
        localityFilter,
        setLocalityFilter,
        refreshDataset,
        applyDataset,
        notifyError,
        clearToast,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export function useProjectStore() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error('useProjectStore must be used inside ProjectProvider');
  }
  return ctx;
}
