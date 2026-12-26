import { readAnswer } from '@/shared/utils/applicationAnswers';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  Phone,
  UserRound,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  decideSharedApplication,
  downloadSharedApplicationsExcel,
  getSharedApplicationCv,
  getSharedApplications,
} from '@/shared/queries/recruitment/recruitment.api';
import {
  ApplicationDecisionModal,
  type DecisionType,
} from '@/features/membership/components/ApplicationDecisionModal';
import { SharedDecisionPledgeModal } from '@/features/membership/components/SharedDecisionPledgeModal';
import { RecentApplicationsWarningModal } from '@/features/membership/components/RecentApplicationsWarningModal';
import { recentOtherApplications } from '@/shared/utils/recentApplications';
import { useTheme } from '@/shared/hooks/useTheme';
import { SEO } from '@/shared/components/SEO';

interface SharedOtherApplication {
  id: string;
  status: string;
  created_at: string;
  vacancy?: {
    id: string;
    title: string;
  } | null;
}

interface SharedApplication {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  created_at: string;
  is_guest?: boolean;
  extra_data?: Record<string, unknown>;
  other_applications?: SharedOtherApplication[];
  user?: {
    name?: string;
    email?: string;
    phone?: string;
    university?: string;
    faculty?: string;
    academic_year?: number | string;
    major?: string;
    username?: string;
    bio?: string | null;
    has_cv?: boolean;
  };
}

interface SharedApplicationsData {
  vacancy: {
    id: string;
    title: string;
  };
  expiresAt: string;
  applications: SharedApplication[];
}

const getStatusClasses = (status: string) => {
  switch (status) {
    case 'ACCEPTED':
      return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'REJECTED':
      return 'border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400';
    default:
      return 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400';
  }
};

const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString(undefined, {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export default function SharedApplicationsPage() {
  const { token = '' } = useParams();
  const [selected, setSelected] = useState<SharedApplication | null>(null);
  const selectedOtherApplications = selected?.other_applications ?? [];
  const selectedExtraData = selected?.extra_data ?? {};
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  // Decision flow: pledge (sign) -> message modal -> send
  const [decision, setDecision] = useState<{
    app: SharedApplication;
    type: DecisionType;
    step: 'warning' | 'pledge' | 'message';
  } | null>(null);
  const [signature, setSignature] = useState('');

  const decideMutation = useMutation({
    mutationFn: ({
      app,
      type,
      message,
    }: {
      app: SharedApplication;
      type: DecisionType;
      message?: string;
    }) =>
      decideSharedApplication(token, app.id, {
        status: type,
        message,
        acknowledged: true,
        signed_by: signature,
      }),
    onSuccess: (result, { app, type }) => {
      toast.success(
        `${app.user?.name || 'Applicant'} ${type === 'ACCEPTED' ? 'accepted' : 'rejected'} — email sent`
      );
      setSelected(cur =>
        cur?.id === app.id ? { ...cur, status: result.status } : cur
      );
      setDecision(null);
      queryClient.invalidateQueries({
        queryKey: ['shared-applications', token],
      });
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          'Could not update the application. Please try again.'
      );
    },
  });
  const { data, isLoading, isError } = useQuery<SharedApplicationsData>({
    queryKey: ['shared-applications', token],
    queryFn: () => getSharedApplications(token),
    enabled: Boolean(token),
    retry: false,
  });

  const [downloading, setDownloading] = useState(false);
  const downloadExcel = async () => {
    setDownloading(true);
    try {
      await downloadSharedApplicationsExcel(token);
    } catch {
      toast.error('Could not download the Excel file.');
    } finally {
      setDownloading(false);
    }
  };

  const openCv = async (applicationId: string) => {
    const blob = await getSharedApplicationCv(token, applicationId);
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  if (isLoading) {
    return (
      <>
        <SEO title="Shared Applications" description="..." noIndex={true} />
        <main className="flex min-h-[60vh] items-center justify-center px-4">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-6 py-5 text-muted-foreground shadow-sm">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Loading shared applications…</span>
          </div>
        </main>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <SEO title="Shared Applications" description="..." noIndex={true} />
        <main className="flex min-h-[60vh] items-center justify-center px-4 py-12">
          <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FileText className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-foreground">
              Share link unavailable
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This link may have expired or been revoked. Ask the person who
              shared it to create a new link.
            </p>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <SEO title="Shared Applications" description="..." noIndex={true} />
      <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/15 via-primary/5 to-card shadow-sm">
            <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <BriefcaseBusiness className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {data.vacancy.title}
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Review applicants and their application details for this
                    role.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 sm:justify-end">
                <div className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Applications
                  </p>
                  <p className="mt-1 text-lg font-semibold text-foreground">
                    {data.applications.length}
                  </p>
                </div>
                <div className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    <Clock3 className="h-3.5 w-3.5" />
                    Link expires
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {formatDateTime(data.expiresAt)}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b border-primary/15 bg-primary/5 px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-semibold text-foreground">Applicants</h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  {data.applications.length} total
                </span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/30 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={() => void downloadExcel()}
                  disabled={downloading || data.applications.length === 0}
                >
                  {downloading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Download Excel
                </button>
              </div>
            </div>

            {data.applications.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-primary/5 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3 font-semibold sm:px-6">
                        Applicant
                      </th>
                      <th className="px-5 py-3 font-semibold sm:px-6">
                        University
                      </th>
                      <th className="px-5 py-3 font-semibold sm:px-6">
                        Applied
                      </th>
                      <th className="px-5 py-3 font-semibold sm:px-6">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right font-semibold sm:px-6">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.applications.map(app => (
                      <tr
                        key={app.id}
                        className="transition-colors hover:bg-muted/30"
                      >
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-1.5">
                            <p className="font-medium text-foreground">
                              {app.user?.name || 'Unknown applicant'}
                            </p>
                            {app.is_guest && (
                              <span className="inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300">
                                Guest
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {app.user?.email || 'Email not provided'}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground sm:px-6">
                          {app.user?.university || 'Not provided'}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-muted-foreground sm:px-6">
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {formatDateTime(app.created_at)}
                          </span>
                        </td>
                        <td className="px-5 py-4 sm:px-6">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(app.status)}`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right sm:px-6">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 font-medium text-primary transition-colors hover:bg-primary/10"
                            onClick={() => setSelected(app)}
                          >
                            <Eye className="h-4 w-4" />
                            View details
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <UserRound className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-semibold text-foreground">
                  No applications yet
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  There are no applications for this vacancy.
                </p>
              </div>
            )}
          </section>
        </div>

        {selected && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden overscroll-contain bg-black/60 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setSelected(null)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="shared-applicant-title"
              className="max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl border border-border bg-background shadow-2xl"
              onClick={event => event.stopPropagation()}
            >
              <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-background/95 px-5 py-4 backdrop-blur sm:px-7">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="shared-applicant-title"
                      className="truncate text-lg font-bold text-foreground sm:text-xl"
                    >
                      {selected.user?.name || 'Applicant'}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {data.vacancy.title} · Applied{' '}
                      {formatDateTime(selected.created_at)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close applicant details"
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  onClick={() => setSelected(null)}
                >
                  <X className="h-5 w-5" />
                </button>
              </header>

              <div className="space-y-5 p-5 sm:p-7">
                <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Application status
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(selected.status)}`}
                    >
                      {selected.status}
                    </span>
                  </div>
                  {selected.status === 'PENDING' ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={() =>
                          setDecision({
                            app: selected,
                            type: 'ACCEPTED',
                            // Warn first if they applied elsewhere recently
                            step:
                              recentOtherApplications(
                                selected.other_applications ?? [],
                                selected.id
                              ).length > 0
                                ? 'warning'
                                : 'pledge',
                          })
                        }
                        disabled={decideMutation.isPending}
                      >
                        <Check className="h-4 w-4" />
                        Accept
                      </button>
                      <button
                        type="button"
                        className="rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={() =>
                          setDecision({
                            app: selected,
                            type: 'REJECTED',
                            step: 'pledge',
                          })
                        }
                        disabled={decideMutation.isPending}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      A decision has already been made for this application.
                    </p>
                  )}
                </section>

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <h3 className="font-semibold text-foreground">
                    Applicant details
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        label: 'Email',
                        value: selected.user?.email,
                        icon: Mail,
                      },
                      {
                        label: 'Phone',
                        value: selected.user?.phone,
                        icon: Phone,
                      },
                      {
                        label: 'University',
                        value: selected.user?.university,
                        icon: GraduationCap,
                      },
                      {
                        label: 'Faculty',
                        value: selected.user?.faculty,
                        icon: UserRound,
                      },
                      {
                        label: 'Academic year',
                        value: selected.user?.academic_year,
                        icon: CalendarDays,
                      },
                      {
                        label: 'Major',
                        value: selected.user?.major,
                        icon: BriefcaseBusiness,
                      },
                      {
                        label: 'Username',
                        value: selected.user?.username,
                        icon: UserRound,
                      },
                    ].map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="min-w-0 rounded-xl border border-border bg-background p-3.5"
                      >
                        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                          <Icon className="h-4 w-4 text-primary" />
                          {label}
                        </p>
                        <p className="mt-2 break-words text-sm font-medium text-foreground">
                          {value || 'Not provided'}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {selected.user?.bio && (
                  <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                    <h3 className="font-semibold text-foreground">About</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {selected.user.bio}
                    </p>
                  </section>
                )}

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <BriefcaseBusiness className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-foreground">
                      Other vacancy applications
                    </h3>
                  </div>
                  {selectedOtherApplications.length > 0 ? (
                    <ul className="mt-4 space-y-2">
                      {selectedOtherApplications.map(application => (
                        <li
                          key={application.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {application.vacancy?.title ||
                                (application.vacancy?.id
                                  ? `ID: ${application.vacancy.id}`
                                  : 'Unknown vacancy')}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Applied{' '}
                              {formatDateTime(application.created_at)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusClasses(application.status)}`}
                          >
                            {application.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">
                      No other vacancy applications.
                    </p>
                  )}
                </section>

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-foreground">CV</h3>
                  </div>
                  {selected.user?.has_cv ? (
                    <button
                      type="button"
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                      onClick={() => void openCv(selected.id)}
                    >
                      <Eye className="h-4 w-4" />
                      View CV
                    </button>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">
                      No CV uploaded.
                    </p>
                  )}
                </section>

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <h3 className="font-semibold text-foreground">
                    Form responses
                  </h3>
                  {Object.keys(selectedExtraData).length > 0 ? (
                    <div className="mt-4 space-y-3">
                    {Object.entries(selectedExtraData).map(([key, raw]) => {
                      const { question, answer, url } = readAnswer(key, raw);
                      return (
                          <div
                          key={key}
                            className="rounded-xl border border-border bg-background p-4"
                          >
                            <p className="text-sm font-semibold text-foreground">
                              {question}
                            </p>
                          {url ? (
                              <a
                                className="mt-2 block break-all text-sm text-primary underline"
                              href={url}
                                target="_blank"
                                rel="noreferrer"
                              >
                              {url}
                              </a>
                            ) : (
                              <p className="mt-2 break-words text-sm text-muted-foreground">
                                {Array.isArray(answer)
                                  ? answer.join(', ')
                                  : String(answer ?? '—')}
                              </p>
                            )}
                          </div>
                      );
                    })}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">
                      No form responses.
                    </p>
                  )}
                </section>
              </div>
            </section>
          </div>
        )}

        <RecentApplicationsWarningModal
          isOpen={decision?.step === 'warning'}
          applicantName={decision?.app.user?.name || 'This applicant'}
          applications={
            decision
              ? recentOtherApplications(
                  decision.app.other_applications ?? [],
                  decision.app.id
                )
              : []
          }
          onCancel={() => setDecision(null)}
          onContinue={() => setDecision(d => (d ? { ...d, step: 'pledge' } : d))}
          darkMode={isDark}
        />
        <SharedDecisionPledgeModal
          isOpen={decision?.step === 'pledge'}
          decision={decision?.type ?? 'ACCEPTED'}
          applicantName={decision?.app?.user?.name}
          defaultSignature={signature}
          darkMode={isDark}
          onClose={() => setDecision(null)}
          onSigned={name => {
            setSignature(name);
            setDecision(d => (d ? { ...d, step: 'message' } : d));
          }}
        />
        <ApplicationDecisionModal
          isOpen={decision?.step === 'message'}
          onClose={() => !decideMutation.isPending && setDecision(null)}
          decision={decision?.type ?? 'ACCEPTED'}
          applicantName={decision?.app?.user?.name || 'Applicant'}
          applicantEmail={decision?.app?.user?.email}
          vacancyTitle={data.vacancy.title}
          isPending={decideMutation.isPending}
          darkMode={isDark}
          onConfirm={async message => {
            if (!decision) return;
            await decideMutation
              .mutateAsync({ app: decision.app, type: decision.type, message })
              .catch(() => {});
          }}
        />
      </main>
    </>
  );
}
