import { create } from 'zustand';

interface UIState {
  selectedNodeId: string | null;
  isSimulationOpen: boolean;
  isConfigPanelOpen: boolean;
  isExportModalOpen: boolean;

  setSelectedNodeId: (id: string | null) => void;
  toggleSimulation: () => void;
  setSimulationOpen: (open: boolean) => void;
  toggleConfigPanel: () => void;
  setConfigPanelOpen: (open: boolean) => void;
  toggleExportModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedNodeId: null,
  isSimulationOpen: false,
  isConfigPanelOpen: false,
  isExportModalOpen: false,

  setSelectedNodeId: (id) =>
    set({ selectedNodeId: id, isConfigPanelOpen: id !== null }),

  toggleSimulation: () => set((s) => ({ isSimulationOpen: !s.isSimulationOpen })),
  setSimulationOpen: (open) => set({ isSimulationOpen: open }),

  toggleConfigPanel: () => set((s) => ({ isConfigPanelOpen: !s.isConfigPanelOpen })),
  setConfigPanelOpen: (open) => set({ isConfigPanelOpen: open }),

  toggleExportModal: () => set((s) => ({ isExportModalOpen: !s.isExportModalOpen })),
}));
