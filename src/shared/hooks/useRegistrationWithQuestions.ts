import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import { useAppSelector } from '@/shared/store/hooks';
import { eventsApi } from '@/shared/queries/events/events.api';
import { getWorkshopQuestions } from '@/shared/queries/workshops/workshops.api';
import type {
  RegistrationAnswers,
  RegistrationQuestion,
} from '@/shared/types/common';

interface UseRegistrationWithQuestionsOptions {
  entityId: string;
  entityType: 'workshop' | 'event';
  isAuthenticated: boolean;
  onRegister: (answers?: RegistrationAnswers) => Promise<unknown>;
}

/**
 * Coordinates registration for workshops and events:
 * checks for questions first and submits directly when none exist,
 * or opens the questions modal when at least one question is configured.
 */
export const useRegistrationWithQuestions = ({
  entityId,
  entityType,
  isAuthenticated,
  onRegister,
}: UseRegistrationWithQuestionsOptions) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAppSelector(state => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCheckingQuestions, setIsCheckingQuestions] = useState(false);
  const [questions, setQuestions] = useState<RegistrationQuestion[]>([]);

  const handleStartRegistration = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // The backend only accepts workshop registrations from users with a CV,
    // the same rule as vacancy applications.
    if (entityType === 'workshop' && !user?.cv_file_key) {
      toast.error(
        'Please upload your CV in your Profile before registering for a workshop.'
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

      if (list.length === 0) {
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

  const handleSubmitAnswers = async (answers: RegistrationAnswers) => {
    await onRegister(answers);
    setIsModalOpen(false);
  };

  return {
    isModalOpen,
    closeModal: () => setIsModalOpen(false),
    questions,
    isCheckingQuestions,
    handleStartRegistration,
    handleSubmitAnswers,
  };
};
