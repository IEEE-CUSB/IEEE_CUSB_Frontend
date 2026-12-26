import type { MouseEvent as ReactMouseEvent } from 'react';
import type { RegistrationStatus } from '@/shared/utils/registrationStatus';
import { motion } from 'framer-motion';
import { HiCalendar, HiLocationMarker, HiClock } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/shared/store/hooks';
import {
  useRegisterForEvent,
  useCancelRegistration,
} from '@/shared/queries/events';
import { CardImage } from '@/shared/components/CardImage';
import { RoleName } from '@/shared/types/auth.types';
import { RegistrationQuestionsModal } from '@/shared/components/RegistrationQuestionsModal';
import { useRegistrationWithQuestions } from '@/shared/hooks/useRegistrationWithQuestions';

interface EventCardProps {
  event: {
    id: string | number;
    title: string;
    category?: string | { id: string; name: string; type: string } | null;
    categoryBadge: string;
    status: string;
    statusBadge: string;
    date: string;
    time: string;
    location: string;
    locationType?: 'physical' | 'virtual' | 'hybrid';
    image: string;
    description: string;
    is_registered?: boolean;
    requires_cv?: boolean;
    allow_guest_registration?: boolean;
    registration_status?: RegistrationStatus | null;
    registration_id?: string;
    remainingSpots?: number;
    is_full?: boolean;
    registrationDeadline?: string;
  };
  index: number;
  darkMode?: boolean;
}

export const EventCard = ({ event, index, darkMode }: EventCardProps) => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector(state => state.auth);

  const isAdmin =
    user?.role?.name === RoleName.ADMIN ||
    user?.role?.name === RoleName.SUPER_ADMIN;

  const { mutateAsync: register, isPending: isRegistering } =
    useRegisterForEvent();
  const { mutate: cancelRegistration, isPending: isCancelling } =
    useCancelRegistration();

  const eventIdStr = event.id.toString();
  const {
    isModalOpen: isQuestionsModalOpen,
    closeModal: closeQuestionsModal,
    questions,
    isCheckingQuestions,
    guestSubmitted,
    handleStartRegistration,
    handleSubmitAnswers,
  } = useRegistrationWithQuestions({
    entityId: eventIdStr,
    entityType: 'event',
    requiresCv: event.requires_cv,
    allowGuestRegistration: event.allow_guest_registration,
    isAuthenticated,
    onRegister: (answers, guestInfo) =>
      register(
        answers || guestInfo
          ? { eventId: eventIdStr, answers, guestInfo }
          : eventIdStr
      ),
  });

  const isRegistrationClosed = event.registrationDeadline
    ? new Date() > new Date(event.registrationDeadline)
    : false;

  const isPending = isCheckingQuestions || isRegistering || isCancelling;

  const isRejected = event.registration_status === 'rejected';

  const handleRegister = (e: ReactMouseEvent) => {
    e.stopPropagation();
    void handleStartRegistration();
  };

  const handleCancelRegistration = (e: ReactMouseEvent) => {
    e.stopPropagation();
    if (event.id) {
      cancelRegistration(event.id.toString());
    }
  };


  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'technical':
        return darkMode
          ? 'bg-blue-900/90 text-blue-200'
          : 'bg-blue-100 text-blue-700';
      case 'non-technical':
        return darkMode
          ? 'bg-purple-900/90 text-purple-200'
          : 'bg-purple-100 text-purple-700';
      case 'social':
        return darkMode
          ? 'bg-orange-900/90 text-orange-200'
          : 'bg-orange-100 text-orange-700';
      case 'professional':
        return darkMode
          ? 'bg-teal-900/90 text-teal-200'
          : 'bg-teal-100 text-teal-700';
      case 'administrative':
        return darkMode
          ? 'bg-indigo-900/90 text-indigo-200'
          : 'bg-indigo-100 text-indigo-700';
      default:
        return darkMode
          ? 'bg-gray-700 text-gray-200'
          : 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'upcoming':
        return darkMode
          ? 'bg-green-900/90 text-green-200'
          : 'bg-green-100 text-green-700';
      case 'completed':
        return darkMode
          ? 'bg-gray-700 text-gray-200'
          : 'bg-gray-100 text-gray-700';
      default:
        return darkMode
          ? 'bg-gray-700 text-gray-200'
          : 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -12 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: 'easeOut',
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      className={`rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-full flex flex-col group ${
        darkMode ? 'bg-gray-800 shadow-blue-900/5' : 'bg-white'
      }`}
    >
      {/* Event Image */}
      <div className="relative min-h-16 sm:aspect-[3/2] overflow-hidden bg-gray-200">
        <CardImage src={event.image} alt={event.title} />
      </div>

      {/* Event Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(typeof event.category === "string" ? event.category : (event.category?.name || ""))} transition-all duration-200`}
          >
            {event.categoryBadge}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(event.status)} transition-all duration-200`}
          >
            {event.statusBadge}
          </span>
          {(event.locationType === 'virtual' || event.locationType === 'hybrid') && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                darkMode
                  ? 'bg-cyan-900/80 text-cyan-200'
                  : 'bg-cyan-100 text-cyan-700'
              }`}
            >
              {event.locationType === 'virtual' ? 'Online' : 'Hybrid'}
            </span>
          )}
        </div>
        <h3
          className={`text-lg font-bold mb-2 transition-colors duration-300 ${
            darkMode ? 'group-hover:text-blue-400' : 'group-hover:text-primary'
          } ${
            event.status === 'Completed'
              ? darkMode
                ? 'text-gray-200'
                : 'text-gray-600'
              : darkMode
                ? 'text-white'
                : 'text-gray-900'
          }`}
        >
          {event.title}
        </h3>

        <div
          className={`space-y-1.5 mb-3 text-xs transition-colors duration-300 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}
        >
          <div className="flex items-center gap-2">
            <HiCalendar className={`w-4 h-4 shrink-0 ${darkMode ? 'text-blue-400' : 'text-primary'}`} />
            <span>{event.date}</span>
            <span>•</span>
            <HiClock className={`w-4 h-4 shrink-0 ${darkMode ? 'text-blue-400' : 'text-primary'}`} />
            <span>{event.time}</span>
          </div>
          <div className="flex items-start gap-2">
            <HiLocationMarker className={`w-4 h-4 shrink-0 mt-0.5 ${darkMode ? 'text-blue-400' : 'text-primary'}`} />
            <span>{event.location}</span>
          </div>
        </div>

        <div className="mt-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={() => navigate(`/events/${event.id}`)}
            className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 hover:shadow-lg ${
              event.status === 'Completed'
                ? darkMode
                  ? 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-500 hover:text-gray-100'
                : darkMode
                  ? 'bg-gray-700 text-gray-100 hover:bg-gray-100 hover:text-gray-900'
                  : 'bg-gray-200 text-gray-900 hover:bg-gray-900 hover:text-gray-200'
            }`}
          >
            {event.status === 'Completed' ? 'View Recap' : 'View Details'}
          </motion.button>

          {/* Registration Button - Only for non-completed events AND non-admin users */}
          {event.status !== 'Completed' && !isAdmin && (
            <>
              {/* Spots remaining indicator */}
              {event.remainingSpots !== undefined && (!isRegistrationClosed || event.is_registered) && (
                <p
                  className={`text-xs text-center mt-2 font-medium ${
                    event.is_full
                      ? darkMode
                        ? 'text-red-400'
                        : 'text-red-500'
                      : darkMode
                        ? 'text-gray-400'
                        : 'text-gray-500'
                  }`}
                >
                  {event.is_full
                    ? 'Event is full'
                    : `${event.remainingSpots} spot${event.remainingSpots !== 1 ? 's' : ''} remaining`}
                </p>
              )}

              {event.registration_status === 'pending' && (
                <p className="text-xs text-center mt-2 font-medium text-amber-600 dark:text-amber-400">
                  Your registration is waiting for approval
                </p>
              )}

              {event.registration_status === 'rejected' && (
                <p className="text-xs text-center mt-2 font-medium text-red-600 dark:text-red-400">
                  Your registration was not accepted
                </p>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={
                  event.is_registered ? handleCancelRegistration : handleRegister
                }
                disabled={
                  isPending ||
                  guestSubmitted ||
                  (!event.is_registered &&
                    (event.is_full || isRegistrationClosed || isRejected))
                }
                className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 hover:shadow-lg mt-2 ${
                  event.is_registered
                    ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30'
                    : guestSubmitted
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 cursor-default'
                      : (event.is_full || isRegistrationClosed || isRejected)
                        ? darkMode
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-primary text-white hover:bg-primary/90 shadow-primary/25'
                } ${isPending ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isPending
                  ? 'Processing...'
                  : event.is_registered
                    ? 'Cancel Registration'
                    : guestSubmitted
                      ? 'Registration Submitted ✓'
                      : isRejected
                        ? 'Not Accepted'
                        : isRegistrationClosed
                        ? 'Registration Closed'
                        : event.is_full
                          ? 'Event Full'
                          : 'Register Now'}
              </motion.button>
            </>
          )}
        </div>
      </div>

      <RegistrationQuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={closeQuestionsModal}
        entityTitle={event.title}
        entityType="event"
        questions={questions}
        allowGuestRegistration={event.allow_guest_registration}
        requiresCv={event.requires_cv}
        isSubmitting={isRegistering}
        onSubmit={handleSubmitAnswers}
      />
    </motion.div>
  );
};
