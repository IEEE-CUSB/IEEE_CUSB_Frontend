import { Modal, Button } from '@ieee-ui/ui';
import { AlertTriangle } from 'lucide-react';
import type { ApplicationSummary } from '@/shared/utils/recentApplications';

interface RecentApplicationsWarningModalProps {
  isOpen: boolean;
  applicantName: string;
  applications: ApplicationSummary[];
  onCancel: () => void;
  onContinue: () => void;
  darkMode?: boolean;
}

const statusClass = (status: string, darkMode: boolean) => {
  switch (status.toUpperCase()) {
    case 'ACCEPTED':
      return darkMode
        ? 'bg-emerald-900/30 text-emerald-300'
        : 'bg-emerald-50 text-emerald-700';
    case 'REJECTED':
      return darkMode ? 'bg-red-900/30 text-red-300' : 'bg-red-50 text-red-700';
    default:
      return darkMode
        ? 'bg-amber-900/30 text-amber-300'
        : 'bg-amber-50 text-amber-700';
  }
};

/** Shown before accepting someone who applied to other vacancies recently. */
export const RecentApplicationsWarningModal = ({
  isOpen,
  applicantName,
  applications,
  onCancel,
  onContinue,
  darkMode = false,
}: RecentApplicationsWarningModalProps) => (
  <Modal
    title="Check before accepting"
    isOpen={isOpen}
    onClose={onCancel}
    size="medium"
    darkMode={darkMode}
  >
    <div className="space-y-5">
      <div
        className={`flex gap-3 rounded-xl border p-4 ${
          darkMode
            ? 'border-amber-500/30 bg-amber-900/20 text-amber-200'
            : 'border-amber-200 bg-amber-50 text-amber-800'
        }`}
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-sm">
          <span className="font-semibold">{applicantName}</span> applied to{' '}
          {applications.length === 1
            ? 'another vacancy'
            : `${applications.length} other vacancies`}{' '}
          in the last 3 months. Take another look before accepting.
        </p>
      </div>

      <ul className="space-y-2">
        {applications.map(application => (
          <li
            key={application.id}
            className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
              darkMode ? 'border-gray-700' : 'border-gray-200'
            }`}
          >
            <div className="min-w-0">
              <p
                className={`truncate text-sm font-medium ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                {application.vacancy?.title || 'Deleted vacancy'}
              </p>
              <p
                className={`mt-0.5 text-xs ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Applied {new Date(application.created_at).toLocaleDateString()}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass(
                application.status,
                darkMode
              )}`}
            >
              {application.status.toLowerCase()}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex justify-end gap-3">
        <Button
          htmlType="button"
          type="secondary"
          onClick={onCancel}
          darkMode={darkMode}
        >
          Go back
        </Button>
        <Button
          htmlType="button"
          type="primary"
          onClick={onContinue}
          darkMode={darkMode}
        >
          Accept anyway
        </Button>
      </div>
    </div>
  </Modal>
);
