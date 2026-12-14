import { createContext, useContext } from 'react';

export type DeletionProgress = {
  stage: string;
  target?: string;
  count?: string;
  detail?: string;
  percent?: number;
};

export type DeleteConfirmation = {
  title?: string;
  message: string;
  details?: string;
  progress?: () => string | DeletionProgress;
  confirmLabel?: string;
  cancelLabel?: string;
  processingLabel?: string;
  processingMessage?: string;
  tone?: 'destructive' | 'primary';
  choices?: { id: string; label: string; details: string }[];
  onConfirm: (choice?: string) => Promise<void>;
};
export const DeleteConfirmationContext = createContext<{
  requestDelete: (options: DeleteConfirmation) => Promise<boolean>;
  isOpen: boolean;
} | null>(null);

export function useDeleteConfirmation() {
  const context = useContext(DeleteConfirmationContext);
  if (!context) throw new Error('Delete actions require DeleteConfirmationProvider.');
  return context;
}
