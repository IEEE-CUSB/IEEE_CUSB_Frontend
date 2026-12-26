import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Modal,
  InputField,
  TextArea,
  Select,
  Button,
  Loader,
} from '@ieee-ui/ui';
import { FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useTheme } from '@/shared/hooks/useTheme';
import { useAppSelector } from '@/shared/store/hooks';
import { savePostAuthRedirect } from '@/shared/utils/postAuthRedirect';
import type {
  GuestApplicantInfo,
  RegistrationAnswers,
  RegistrationQuestion,
} from '@/shared/types/common';
import { makeLocalFileCopy, FileReadError } from '@/shared/utils/localFileCopy';
import {
  uploadApplicationFile,
  uploadGuestCv,
} from '@/shared/queries/recruitment/recruitment.api';
import {
  ApplicantInfoFields,
  createInitialApplicantInfo,
  toGuestApplicantPayload,
  validateApplicantInfo,
  type ApplicantInfoErrors,
  type ApplicantInfoValues,
} from './ApplicantInfoFields';

interface RegistrationQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityTitle: string;
  entityType: 'workshop' | 'event';
  questions: RegistrationQuestion[];
  allowGuestRegistration?: boolean;
  requiresCv?: boolean;
  isLoadingQuestions?: boolean;
  isErrorQuestions?: boolean;
  isSubmitting: boolean;
  onSubmit: (
    answers: RegistrationAnswers,
    guestInfo?: GuestApplicantInfo
  ) => Promise<void> | void;
}

export const RegistrationQuestionsModal: React.FC<
  RegistrationQuestionsModalProps
> = ({
  isOpen,
  onClose,
  entityTitle,
  entityType,
  questions,
  allowGuestRegistration = false,
  requiresCv,
  isLoadingQuestions = false,
  isErrorQuestions = false,
  isSubmitting,
  onSubmit,
}) => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAppSelector(state => state.auth);
  const needsCv = requiresCv ?? entityType === 'workshop';
  const hasAccountCv = Boolean(user?.cv_file_key);

  const [answers, setAnswers] = useState<RegistrationAnswers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pendingFiles, setPendingFiles] = useState<Record<string, File>>({});
  const [applicantInfo, setApplicantInfo] = useState<ApplicantInfoValues>(() =>
    createInitialApplicantInfo(isAuthenticated ? user : null)
  );
  const [applicantErrors, setApplicantErrors] = useState<ApplicantInfoErrors>(
    {}
  );
  const [pendingCvFile, setPendingCvFile] = useState<File | null>(null);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (isOpen) {
      setAnswers({});
      setErrors({});
      setPendingFiles({});
      setApplicantInfo(createInitialApplicantInfo(isAuthenticated ? user : null));
      setApplicantErrors({});
      setPendingCvFile(null);
      setIsUploadingFiles(false);
      setShowDiscardConfirm(false);
    }
  }, [isOpen, isAuthenticated, user]);

  const sortedQuestions = useMemo(() => {
    if (!Array.isArray(questions)) return [];
    return [...questions].sort(
      (a, b) => Number(a.order ?? 0) - Number(b.order ?? 0)
    );
  }, [questions]);

  const hasUnsavedChanges = useMemo(() => {
    if (pendingCvFile || Object.keys(pendingFiles).length > 0) return true;
    return Object.values(answers).some(val =>
      Array.isArray(val)
        ? val.length > 0
        : typeof val === 'string' && val.trim() !== ''
    );
  }, [answers, pendingFiles, pendingCvFile]);

  const busy = isSubmitting || isUploadingFiles;

  const handleRequestClose = () => {
    if (busy) return;
    if (hasUnsavedChanges && (sortedQuestions.length > 0 || allowGuestRegistration)) {
      setShowDiscardConfirm(true);
      return;
    }
    onClose();
  };

  const handleApplicantChange = (
    field: keyof ApplicantInfoValues,
    value: string
  ) => {
    setApplicantInfo(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'faculty' ? { major: 'General' } : {}),
    }));
    if (applicantErrors[field]) {
      setApplicantErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCvFileChange = (file: File | null, error?: string) => {
    setPendingCvFile(file);
    setApplicantErrors(prev => {
      const next = { ...prev };
      if (error) next.cv = error;
      else delete next.cv;
      return next;
    });
  };

  const handleConfirmDiscard = () => {
    setShowDiscardConfirm(false);
    onClose();
  };

  const handleInputChange = (
    questionId: string,
    value: string | string[]
  ) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    if (errors[questionId]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const handleFileChange = async (
    questionId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = e.target;
    const picked = input.files?.[0];
    if (!picked) return;

    let file: File;
    try {
      file = await makeLocalFileCopy(picked);
    } catch (error) {
      input.value = '';
      setPendingFiles(prev => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      handleInputChange(questionId, '');
      setErrors(prev => ({
        ...prev,
        [questionId]:
          error instanceof FileReadError
            ? error.message
            : 'Could not read this file.',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      input.value = '';
      setPendingFiles(prev => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      handleInputChange(questionId, '');
      setErrors(prev => ({
        ...prev,
        [questionId]: 'File size must be less than 5MB',
      }));
      return;
    }

    setPendingFiles(prev => ({ ...prev, [questionId]: file }));
    handleInputChange(questionId, file.name);
  };

  const getRequiredErrorMessage = (question: RegistrationQuestion): string => {
    if (question.type === 'MULTIPLE_CHOICE') {
      return question.allow_multiple_selection
        ? 'Please select at least one option'
        : 'Please select an option';
    }
    if (question.type === 'FILE') {
      return 'Please upload a required file';
    }
    return 'This question is required';
  };

  const scrollToFirstError = (validationErrors: Record<string, string>) => {
    const firstErrorQuestion = sortedQuestions.find(
      q => validationErrors[q.id]
    );
    if (!firstErrorQuestion) return;

    requestAnimationFrame(() => {
      const container = questionRefs.current[firstErrorQuestion.id];
      if (!container) return;

      container.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const focusable = container.querySelector<HTMLElement>(
        'input:not([type="hidden"]), textarea, select'
      );
      focusable?.focus({ preventScroll: true });
    });
  };

  const validateForm = (): Record<string, string> => {
    const newErrors: Record<string, string> = {};

    sortedQuestions.forEach(q => {
      const existingError = errors[q.id];
      if (existingError && q.type === 'FILE' && !pendingFiles[q.id]) {
        newErrors[q.id] = existingError;
        return;
      }

      if (!q.is_required) return;

      if (q.type === 'FILE') {
        const fileName = answers[q.id];
        if (
          !pendingFiles[q.id] &&
          (typeof fileName !== 'string' || fileName.trim() === '')
        ) {
          newErrors[q.id] = getRequiredErrorMessage(q);
        }
        return;
      }

      const value = answers[q.id];
      const isEmpty =
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);

      if (isEmpty) {
        newErrors[q.id] = getRequiredErrorMessage(q);
      }
    });

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextApplicantErrors = allowGuestRegistration
      ? validateApplicantInfo(applicantInfo, {
          requiresCv: needsCv,
          hasAccountCv: isAuthenticated && hasAccountCv,
          pendingCvFile,
        })
      : {};
    const newErrors = validateForm();

    if (
      Object.keys(nextApplicantErrors).length > 0 ||
      Object.keys(newErrors).length > 0
    ) {
      setApplicantErrors(nextApplicantErrors);
      setErrors(newErrors);
      toast.error('Please fill in all required fields before submitting.');
      if (Object.keys(nextApplicantErrors).length === 0) {
        scrollToFirstError(newErrors);
      }
      return;
    }

    try {
      setIsUploadingFiles(true);
      const finalAnswers: RegistrationAnswers = {};
      let uploadedCvKey: string | undefined;

      if (allowGuestRegistration && pendingCvFile) {
        try {
          const res = await uploadGuestCv(pendingCvFile);
          uploadedCvKey = res.public_id;
        } catch {
          toast.error('Failed to upload CV. Please check it is a valid PDF under 5 MB.');
          setIsUploadingFiles(false);
          return;
        }
      }

      for (const q of sortedQuestions) {
        const pendingFile = pendingFiles[q.id];
        if (pendingFile) {
          try {
            const res = await uploadApplicationFile(pendingFile);
            // The backend expects the stored file key, not its URL
            finalAnswers[q.id] = res.public_id;
          } catch {
            toast.error('Failed to upload file for a question.');
            setIsUploadingFiles(false);
            return;
          }
        } else {
          const val = answers[q.id];
          if (val !== undefined) {
            const hasValue = Array.isArray(val)
              ? val.length > 0
              : val.trim() !== '';
            if (hasValue) {
              finalAnswers[q.id] = val;
            }
          }
        }
      }

      const guestPayload = allowGuestRegistration
        ? toGuestApplicantPayload(applicantInfo, uploadedCvKey)
        : undefined;

      setIsUploadingFiles(false);
      await onSubmit(finalAnswers, guestPayload);
    } catch {
      setIsUploadingFiles(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleRequestClose}
        title={`Register for ${entityTitle}`}
        size="large"
        darkMode={isDark}
      >
        <div className="space-y-6" onClick={e => e.stopPropagation()}>
          {isLoadingQuestions ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <Loader size="medium" />
              <p
                className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
              >
                Loading registration questions...
              </p>
            </div>
          ) : isErrorQuestions ? (
            <div className="space-y-4">
              <div
                className={`text-center p-6 rounded-xl border ${
                  isDark
                    ? 'border-red-900/40 bg-red-900/20'
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <p
                  className={`text-sm font-medium ${
                    isDark ? 'text-red-300' : 'text-red-700'
                  }`}
                >
                  Failed to load registration questions. Please try again.
                </p>
              </div>
              <div className="flex justify-end">
                <Button
                  buttonText="Close"
                  onClick={handleRequestClose}
                  type="basic"
                  width="fit"
                  darkMode={isDark}
                />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {allowGuestRegistration && (
                <ApplicantInfoFields
                  values={applicantInfo}
                  errors={applicantErrors}
                  onChange={handleApplicantChange}
                  isAuthenticated={isAuthenticated}
                  requiresCv={needsCv}
                  hasAccountCv={isAuthenticated && hasAccountCv}
                  pendingCvFile={pendingCvFile}
                  onCvFileChange={handleCvFileChange}
                  onSignInClick={() => {
                    savePostAuthRedirect(location.pathname + location.search);
                    onClose();
                    navigate('/login');
                  }}
                  disabled={busy}
                  isDark={isDark}
                  idPrefix={`reg-${entityType}`}
                />
              )}

              {sortedQuestions.length > 0 ? (
                <>
                  <p
                    className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    Please answer the following questions to complete your{' '}
                    {entityType} registration. Fields marked with{' '}
                    <span className="text-red-500 font-semibold">*</span> are
                    required.
                  </p>

                  <div className="space-y-6">
                    {sortedQuestions.map(q => (
                      <div
                        key={q.id}
                        ref={el => {
                          questionRefs.current[q.id] = el;
                        }}
                        className={`space-y-2 rounded-xl transition-colors ${
                          errors[q.id]
                            ? isDark
                              ? 'bg-red-950/20 ring-1 ring-red-500/40 p-3.5 -mx-3.5'
                              : 'bg-red-50/60 ring-1 ring-red-300 p-3.5 -mx-3.5'
                            : ''
                        }`}
                      >
                      {q.type === 'TEXT' && (
                        <InputField
                          id={`reg-q-${q.id}`}
                          label={`${q.question_text}${q.is_required ? ' *' : ''}`}
                          value={(answers[q.id] as string) || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleInputChange(q.id, e.target.value)
                          }
                          error={errors[q.id]}
                          darkMode={isDark}
                        />
                      )}

                      {q.type === 'LONG_TEXT' && (
                        <TextArea
                          id={`reg-q-${q.id}`}
                          label={`${q.question_text}${q.is_required ? ' *' : ''}`}
                          value={(answers[q.id] as string) || ''}
                          onChange={(
                            e: React.ChangeEvent<HTMLTextAreaElement>
                          ) => handleInputChange(q.id, e.target.value)}
                          error={errors[q.id]}
                          darkMode={isDark}
                        />
                      )}

                      {q.type === 'MULTIPLE_CHOICE' && (
                        <div className="mb-2">
                          <label
                            className={`block text-sm font-medium mb-2 ${
                              isDark ? 'text-gray-300' : 'text-gray-700'
                            }`}
                          >
                            {q.question_text}
                            {q.is_required && (
                              <span className="text-red-500 ml-0.5">*</span>
                            )}
                          </label>
                          {q.allow_multiple_selection ? (
                            <div className="space-y-2">
                              {q.options?.map((opt, i) => {
                                const current = Array.isArray(answers[q.id])
                                  ? (answers[q.id] as string[])
                                  : [];
                                const isChecked = current.includes(opt);
                                return (
                                  <label
                                    key={i}
                                    className="flex items-center gap-2 cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={e => {
                                        if (e.target.checked) {
                                          handleInputChange(q.id, [
                                            ...current,
                                            opt,
                                          ]);
                                        } else {
                                          handleInputChange(
                                            q.id,
                                            current.filter(v => v !== opt)
                                          );
                                        }
                                      }}
                                      className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary"
                                    />
                                    <span
                                      className={`text-sm ${
                                        isDark
                                          ? 'text-gray-300'
                                          : 'text-gray-600'
                                      }`}
                                    >
                                      {opt}
                                    </span>
                                  </label>
                                );
                              })}
                              {errors[q.id] && (
                                <p className="text-red-500 text-xs mt-1">
                                  {errors[q.id]}
                                </p>
                              )}
                            </div>
                          ) : (
                            <Select
                              id={`reg-q-${q.id}`}
                              label=""
                              value={(answers[q.id] as string) || ''}
                              onChange={e =>
                                handleInputChange(q.id, e.target.value)
                              }
                              options={[
                                { label: 'Select an option...', value: '' },
                                ...(q.options?.map(opt => ({
                                  label: opt,
                                  value: opt,
                                })) || []),
                              ]}
                              error={errors[q.id]}
                              darkMode={isDark}
                            />
                          )}
                        </div>
                      )}

                      {q.type === 'FILE' && (
                        <div>
                          <label
                            className={`block text-sm font-medium mb-1.5 ${
                              isDark ? 'text-gray-300' : 'text-gray-700'
                            }`}
                          >
                            {q.question_text}
                            {q.is_required && (
                              <span className="text-red-500 ml-0.5">*</span>
                            )}
                          </label>
                          <input
                            type="file"
                            onChange={e => handleFileChange(q.id, e)}
                            className={`block w-full text-sm ${
                              isDark
                                ? 'text-gray-300 file:bg-gray-700 file:text-gray-300'
                                : 'text-gray-500 file:bg-gray-100 file:text-gray-700'
                            } file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold hover:file:bg-opacity-80 transition-colors cursor-pointer`}
                          />
                          {errors[q.id] && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors[q.id]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    ))}
                  </div>
                </>
              ) : !allowGuestRegistration ? (
                <p
                  className={`text-sm py-4 ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  No additional questions are required for this {entityType}.
                  Click below to confirm your registration.
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  buttonText="Cancel"
                  onClick={handleRequestClose}
                  type="basic"
                  width="fit"
                  darkMode={isDark}
                  disabled={busy}
                />
                <Button
                  buttonText={
                    busy
                      ? 'Submitting...'
                      : sortedQuestions.length > 0 || allowGuestRegistration
                        ? 'Submit Registration'
                        : 'Confirm Registration'
                  }
                  type="primary"
                  width="fit"
                  loading={busy}
                  disabled={busy}
                  darkMode={isDark}
                  onClick={() =>
                    handleSubmit({
                      preventDefault: () => {},
                    } as React.FormEvent)
                  }
                />
              </div>
            </form>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        title="Discard Unsaved Answers?"
        size="small"
        darkMode={isDark}
      >
        <div className="space-y-5" onClick={e => e.stopPropagation()}>
          <div className="flex justify-center">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center ${
                isDark ? 'bg-amber-900/30' : 'bg-amber-50'
              }`}
            >
              <FaExclamationTriangle
                className={`w-7 h-7 ${
                  isDark ? 'text-amber-400' : 'text-amber-500'
                }`}
              />
            </div>
          </div>

          <div className="text-center space-y-2">
            <p
              className={`font-semibold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              You have unsaved registration answers
            </p>
            <p
              className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              Are you sure you want to cancel? Any fields you have already
              filled in will be lost.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              buttonText="Keep Editing"
              onClick={() => setShowDiscardConfirm(false)}
              type="basic"
              width="fit"
              darkMode={isDark}
            />
            <Button
              buttonText="Discard & Close"
              onClick={handleConfirmDiscard}
              type="danger"
              width="fit"
              darkMode={isDark}
            />
          </div>
        </div>
      </Modal>
    </>
  );
};

export default RegistrationQuestionsModal;
