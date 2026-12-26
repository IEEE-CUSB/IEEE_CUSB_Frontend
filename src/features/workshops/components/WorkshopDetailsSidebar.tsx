import type { RegistrationStatus } from '@/shared/utils/registrationStatus';
import { motion } from 'framer-motion';
import {
  HiCalendar,
  HiClock,
  HiLocationMarker,
  HiUserCircle,
  HiExclamation,
} from 'react-icons/hi';
import { useAppSelector } from '@/shared/store/hooks';
import { RoleName } from '@/shared/types/auth.types';
import {
  useRegisterWorkshop,
  useCancelWorkshopRegistration,
} from '@/shared/queries/workshops';
import { format } from 'date-fns/format';
import { RegistrationQuestionsModal } from '@/shared/components/RegistrationQuestionsModal';
import { useRegistrationWithQuestions } from '@/shared/hooks/useRegistrationWithQuestions';

interface WorkshopDetailsSidebarProps {
  startTime: string;
  endTime: string;
  location: string;
  instructors?: {
    id: string;
    name: string;
    title?: string;
    avatar?: string;
  }[];
  registrationDeadline: string;
  workshopId: string | number;
  workshopTitle?: string;
  isRegistered?: boolean;
  requiresCv?: boolean;
  allowGuestRegistration?: boolean;
  registrationStatus?: RegistrationStatus | null;
  registrationId?: string;
  capacity?: number;
  remainingSpots?: number;
  isFull?: boolean;
  darkMode?: boolean;
}

export const WorkshopDetailsSidebar = ({
  startTime,
  endTime,
  location,
  instructors,
  registrationDeadline,
  workshopId,
  workshopTitle = 'Workshop',
  isRegistered,
  requiresCv,
  allowGuestRegistration,
  registrationStatus,
  capacity,
  remainingSpots,
  isFull,
  darkMode,
}: WorkshopDetailsSidebarProps) => {
  const { isAuthenticated, user } = useAppSelector(state => state.auth);

  const isAdmin =
    user?.role?.name === RoleName.ADMIN ||
    user?.role?.name === RoleName.SUPER_ADMIN;

  const { mutateAsync: register, isPending: isRegistering } =
    useRegisterWorkshop();
  const { mutate: cancelRegistration, isPending: isCancelling } =
    useCancelWorkshopRegistration();

  const workshopIdStr = workshopId.toString();
  const {
    isModalOpen: isQuestionsModalOpen,
    closeModal: closeQuestionsModal,
    questions,
    isCheckingQuestions,
    guestSubmitted,
    handleStartRegistration,
    handleSubmitAnswers,
  } = useRegistrationWithQuestions({
    entityId: workshopIdStr,
    entityType: 'workshop',
    requiresCv,
    allowGuestRegistration,
    isAuthenticated,
    onRegister: (answers, guestInfo) =>
      register(
        answers || guestInfo
          ? { id: workshopIdStr, answers, guestInfo }
          : workshopIdStr
      ),
  });

  const handleRegister = () => {
    void handleStartRegistration();
  };

  const handleCancelRegistration = () => {
    if (workshopId) {
      cancelRegistration(workshopId.toString());
    }
  };

  const isPending = isCheckingQuestions || isRegistering || isCancelling;

  const isAwaitingApproval =
    !!isRegistered && registrationStatus === 'pending';

  const isRejected = registrationStatus === 'rejected';

  // Check if workshops have valid dates
  const isValidDate = (dateString: string) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  // Check if registration is still open
  const now = new Date();
  const deadline = isValidDate(registrationDeadline)
    ? new Date(registrationDeadline)
    : new Date(0); // Default to closed if invalid
  const isRegistrationOpen =
    isValidDate(registrationDeadline) && now < deadline;

  // Format dates
  const startDateObj = isValidDate(startTime)
    ? new Date(startTime)
    : new Date();
  const endDateObj = isValidDate(endTime) ? new Date(endTime) : new Date();
  const isSameDay =
    startDateObj.getDate() === endDateObj.getDate() &&
    startDateObj.getMonth() === endDateObj.getMonth() &&
    startDateObj.getFullYear() === endDateObj.getFullYear();

  const renderDateTime = () => {
    if (!isValidDate(startTime) || !isValidDate(endTime)) {
      return (
        <div
          className={`italic ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}
        >
          Date and time to be announced
        </div>
      );
    }

    if (isSameDay) {
      return (
        <>
          {/* Date */}
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? 'bg-blue-900/40' : 'bg-blue-50'
              }`}
            >
              <HiCalendar
                className={`w-5 h-5 ${
                  darkMode ? 'text-blue-300' : 'text-blue-600'
                }`}
              />
            </div>
            <div>
              <p
                className={`text-xs font-semibold uppercase tracking-wide ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Date
              </p>
              <p
                className={`text-base font-semibold mt-1 ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                {format(startDateObj, 'MMMM d, yyyy')}
              </p>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? 'bg-green-900/40' : 'bg-green-50'
              }`}
            >
              <HiClock
                className={`w-5 h-5 ${
                  darkMode ? 'text-green-300' : 'text-green-600'
                }`}
              />
            </div>
            <div>
              <p
                className={`text-xs font-semibold uppercase tracking-wide ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Time
              </p>
              <p
                className={`text-base font-semibold mt-1 ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                {format(startDateObj, 'h:mm a')} -{' '}
                {format(endDateObj, 'h:mm a')}
              </p>
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        {/* Start */}
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-lg ${
              darkMode ? 'bg-blue-900/40' : 'bg-blue-50'
            }`}
          >
            <HiCalendar
              className={`w-5 h-5 ${
                darkMode ? 'text-blue-300' : 'text-blue-600'
              }`}
            />
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase tracking-wide ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              Start
            </p>
            <p
              className={`text-base font-semibold mt-1 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}
            >
              {format(startDateObj, 'MMM d, yyyy • h:mm a')}
            </p>
          </div>
        </div>

        {/* End */}
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-lg ${
              darkMode ? 'bg-blue-900/40' : 'bg-blue-50'
            }`}
          >
            <HiClock
              className={`w-5 h-5 ${
                darkMode ? 'text-blue-300' : 'text-blue-600'
              }`}
            />
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase tracking-wide ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              End
            </p>
            <p
              className={`text-base font-semibold mt-1 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}
            >
              {format(endDateObj, 'MMM d, yyyy • h:mm a')}
            </p>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="space-y-6">
      {/* workshop Details Card */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={`rounded-2xl shadow-lg p-6 border-t-4 ${
          darkMode
            ? 'bg-gray-800 border-primary-light'
            : 'bg-white border-primary'
        }`}
      >
        <h2
          className={`text-2xl font-bold mb-6 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}
        >
          Workshop Details
        </h2>

        <div className="space-y-4">
          {renderDateTime()}

          {/* Registration Deadline */}
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? 'bg-red-900/40' : 'bg-red-50'
              }`}
            >
              <HiExclamation
                className={`w-5 h-5 ${
                  darkMode ? 'text-red-300' : 'text-red-600'
                }`}
              />
            </div>
            <div>
              <p
                className={`text-xs font-semibold uppercase tracking-wide ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Registration Deadline
              </p>
              <p
                className={`text-base font-semibold mt-1 ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                {isValidDate(registrationDeadline)
                  ? format(deadline, 'MMMM d, yyyy • h:mm a')
                  : 'No deadline set'}
              </p>
            </div>
          </div>

          {/* Venue */}
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? 'bg-purple-900/40' : 'bg-purple-50'
              }`}
            >
              <HiLocationMarker
                className={`w-5 h-5 ${
                  darkMode ? 'text-purple-300' : 'text-purple-600'
                }`}
              />
            </div>
            <div className="flex-1">
              <p
                className={`text-xs font-semibold uppercase tracking-wide ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Venue
              </p>
              <p
                className={`text-base font-semibold mt-1 ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                {location}
              </p>
              <button
                className={`text-sm hover:underline transition-colors mt-1 font-medium ${
                  darkMode
                    ? 'text-primary-light hover:text-primary-light/80'
                    : 'text-primary hover:text-primary/80'
                }`}
              >
                View Map
              </button>
            </div>
          </div>
        </div>

        {/* Availability Section */}
        {capacity !== undefined && remainingSpots !== undefined && (
          <div
            className={`mt-6 pt-6 border-t ${
              darkMode ? 'border-gray-700' : 'border-gray-200'
            }`}
          >
            <h3
              className={`text-xs font-semibold uppercase tracking-wide mb-3 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              Availability
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span
                  className={`text-sm font-medium ${
                    darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  {isFull
                    ? 'Workshop is full'
                    : `${remainingSpots} spot${remainingSpots !== 1 ? 's' : ''} remaining`}
                </span>
                <span
                  className={`text-xs font-medium ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  {capacity - remainingSpots}/{capacity}
                </span>
              </div>
              {/* Progress bar */}
              <div
                className={`w-full h-2 rounded-full overflow-hidden ${
                  darkMode ? 'bg-gray-700' : 'bg-gray-200'
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isFull
                      ? 'bg-red-500'
                      : remainingSpots <= capacity * 0.2
                        ? 'bg-orange-500'
                        : 'bg-primary'
                  }`}
                  style={{
                    width: `${Math.min(((capacity - remainingSpots) / capacity) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Instructors Section */}
        {instructors && instructors.length > 0 && (
          <div
            className={`mt-6 pt-6 border-t ${
              darkMode ? 'border-gray-700' : 'border-gray-200'
            }`}
          >
            <h3
              className={`text-xs font-semibold uppercase tracking-wide mb-3 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              Instructors
            </h3>
            <div className="space-y-4">
              {instructors.map((instructor) => (
                <div key={instructor.id} className="flex items-center gap-3">
                  {instructor.avatar ? (
                    <img
                      src={instructor.avatar}
                      alt={instructor.name}
                      className="w-12 h-12 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
                      <HiUserCircle className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div>
                    <p
                      className={`font-semibold ${
                        darkMode ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {instructor.name}
                    </p>
                    {instructor.title && (
                      <p
                        className={`text-sm ${
                          darkMode ? 'text-gray-300' : 'text-gray-600'
                        }`}
                      >
                        {instructor.title}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Registration Action - Hide for Admins */}
      {!isAdmin && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className={`rounded-2xl shadow-lg p-6 ${
            darkMode ? 'bg-gray-800' : 'bg-white'
          }`}
        >
          <h2
            className={`text-2xl font-bold mb-4 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}
          >
            {isAwaitingApproval
              ? 'Waiting for approval'
              : isRegistered
              ? 'You are registered!'
              : isRejected
              ? 'Registration not accepted'
              : !isRegistrationOpen
                ? 'Registration Closed'
                : 'Secure your spot'}
          </h2>

          {isRegistered ? (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-lg flex items-center gap-3 ${
                  darkMode
                    ? 'bg-green-900/40 text-green-300'
                    : 'bg-green-50 text-green-700'
                }`}
              >
                <svg
                  className="w-6 h-6 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <p className="font-medium">
                  {isAwaitingApproval
                    ? 'Registration received. An admin will review it.'
                    : 'Registration Confirmed'}
                </p>
              </div>

              <button
                onClick={handleCancelRegistration}
                disabled={isPending}
                className={`w-full font-semibold py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  darkMode
                    ? 'bg-red-900/40 hover:bg-red-900/50 text-red-300'
                    : 'bg-red-50 hover:bg-red-100 text-red-600'
                }`}
              >
                {isPending ? 'Processing...' : 'Cancel Registration'}
              </button>
            </div>
          ) : guestSubmitted ? (
            <div
              className={`p-4 rounded-lg text-sm font-medium ${
                darkMode
                  ? 'bg-green-900/40 text-green-300'
                  : 'bg-green-50 text-green-700'
              }`}
            >
              Registration submitted! Updates will be sent to your email.
            </div>
          ) : (
            <div className="space-y-4">
              <p
                className={`mb-4 ${
                  darkMode ? 'text-gray-300' : 'text-gray-600'
                }`}
              >
                Join us for this exciting workshop. Click below to register.
              </p>

              <button
                onClick={handleRegister}
                className={`w-full font-semibold py-3 rounded-lg transition-all duration-200 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                  isFull || !isRegistrationOpen || isRejected
                    ? darkMode
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-primary hover:bg-primary/90 text-white hover:scale-[1.02]'
                }`}
                disabled={!isRegistrationOpen || isPending || isFull || isRejected}
              >
                {isPending
                  ? 'Processing...'
                  : isRejected
                  ? 'Not Accepted'
                  : !isRegistrationOpen
                    ? 'Registration Closed'
                    : isFull
                      ? 'Workshop Full'
                      : 'Register Now'}
              </button>
            </div>
          )}

          {/* Registration Info */}
          {isRegistrationOpen && !isRegistered && !isFull && (
            <p
              className={`text-xs text-center mt-4 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              Limited seats available. Register soon!
            </p>
          )}

          {isFull && !isRegistered && (
            <p
              className={`text-xs text-center mt-4 font-medium ${
                darkMode ? 'text-red-300' : 'text-red-500'
              }`}
            >
              This workshop has reached maximum capacity.
            </p>
          )}

          {!isRegistrationOpen && !isRegistered && (
            <p
              className={`text-xs text-center mt-4 font-medium ${
                darkMode ? 'text-red-300' : 'text-red-500'
              }`}
            >
              Registration deadline has passed.
            </p>
          )}
        </motion.div>
      )}

      <RegistrationQuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={closeQuestionsModal}
        entityTitle={workshopTitle}
        entityType="workshop"
        questions={questions}
        allowGuestRegistration={allowGuestRegistration}
        requiresCv={requiresCv}
        isSubmitting={isRegistering}
        onSubmit={handleSubmitAnswers}
      />
    </div>
  );
};
