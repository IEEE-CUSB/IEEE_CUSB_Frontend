import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import { useAppSelector } from '@/shared/store/hooks';
import { eventsApi } from '@/shared/queries/events/events.api';
import { getWorkshopQuestions } from '@/shared/queries/workshops/workshops.api';
import {
  hasGuestSubmitted,
  markGuestSubmitted,
} from '@/shared/utils/guestSubmissions';
import type {
  GuestApplicantInfo,
  RegistrationAnswers,
  RegistrationQuestion,
} from '@/shared/types/common';

interface UseRegistrationWithQuestionsOptions {
  entityId: string;
  entityType: 'workshop' | 'event';
  isAuthenticated: boolean;
  onRegister: (
    answers?: RegistrationAnswers,
    guestInfo?: GuestApplicantInfo
  ) => Promise<unknown>;
  /** Whether this event or workshop needs a CV; set by the admin. */
  requiresCv?: boolean;
  /** Whether guests (non-registered users) can register for this item. */
  allowGuestRegistration?: boolean;
}

/**
 * Coordinates registration for workshops and events:
 * checks for questions first and submits directly when none exist (and guest
 * registration is off), or opens the form modal when guest registration is
 * enabled or at least one custom question is configured.
 */
export const useRegistrationWithQuestions = ({
  entityId,
  entityType,
  isAuthenticated,
  onRegister,
  requiresCv,
  allowGuestRegistration = false,
}: UseRegistrationWithQuestionsOptions) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAppSelector(state => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCheckingQuestions, setIsCheckingQuestions] = useState(false);
  const [questions, setQuestions] = useState<RegistrationQuestion[]>([]);
  const [guestSubmitted, setGuestSubmitted] = useState(() =>
    !isAuthenticated ? hasGuestSubmitted(entityType, entityId) : false
  );

  const needsCv = requiresCv ?? entityType === 'workshop';

  const handleStartRegistration = async () => {
    if (!isAuthenticated && !allowGuestRegistration) {
      navigate('/login');
      return;
    }

    // When guest registration is off, enforce profile CV before opening the form.
    // When guest registration is on, users (including logged-in users without a
    // profile CV) can upload a CV right inside the registration modal.
    if (!allowGuestRegistration && needsCv && !user?.cv_file_key) {
      toast.error(
        `Please upload your CV in your Profile before registering for this ${entityType}.`
      );
      navigate('/profile');
      return;
    }

    try {
      setIsCheckingQuestions(true);
      const queryKey =
        entityType === 'workshop'
          ? QUERY_KEYS.WORKSHOPS.QUESTIONS(entityId)
          : QUERY_KEYS.EVENTS.QUESTIONS(entityId);

      const fetchedQuestions = await queryClient.fetchQuery({
        queryKey,
        queryFn: () =>
          entityType === 'workshop'
            ? getWorkshopQuestions(entityId)
            : eventsApi.getEventQuestions(entityId),
      });

      const list = Array.isArray(fetchedQuestions) ? fetchedQuestions : [];

      if (list.length === 0 && !allowGuestRegistration) {
        await onRegister();
        return;
      }

      setQuestions(list);
      setIsModalOpen(true);
    } catch {
      toast.error('Failed to load registration questions. Please try again.');
    } finally {
      setIsCheckingQuestions(false);
    }
  };

  const handleSubmitAnswers = async (
    answers: RegistrationAnswers,
    guestInfo?: GuestApplicantInfo
  ) => {
    await onRegister(
      Object.keys(answers).length > 0 ? answers : undefined,
      guestInfo
    );
    if (!isAuthenticated) {
      markGuestSubmitted(entityType, entityId);
      setGuestSubmitted(true);
    }
    setIsModalOpen(false);
  };

  return {
    isModalOpen,
    closeModal: () => setIsModalOpen(false),
    questions,
    isCheckingQuestions,
    guestSubmitted,
    handleStartRegistration,
    handleSubmitAnswers,
  };
};
