/** How far back to look for an applicant's other applications: 3 months. */
const RECENT_DAYS = 90;

export interface ApplicationSummary {
  id: string;
  status: string;
  created_at: string;
  vacancy?: { id: string; title: string } | null;
}

/**
 * The applicant's other vacancy applications from the last 3 months,
 * newest first. Used to warn before accepting someone who also applied
 * elsewhere recently.
 */
export const recentOtherApplications = <T extends ApplicationSummary>(
  applications: T[],
  currentApplicationId: string,
  now = Date.now()
): T[] =>
  applications
    .filter(
      application =>
        application.id !== currentApplicationId &&
        now - new Date(application.created_at).getTime() <=
          RECENT_DAYS * 24 * 60 * 60 * 1000
    )
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
