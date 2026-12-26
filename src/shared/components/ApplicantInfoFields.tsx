import React, { useState } from 'react';
import { InputField, Select } from '@ieee-ui/ui';
import UniversityList from '@/constants/universityList';
import FacultyList from '@/constants/facultyList';
import { getDepartmentsForFaculty } from '@/constants/departmentList';
import { makeLocalFileCopy, FileReadError } from '@/shared/utils/localFileCopy';
import type { User } from '@/shared/types/auth.types';
import type { GuestApplicantInfo } from '@/shared/types/common';

export interface ApplicantInfoValues {
  name: string;
  email: string;
  phone: string;
  university: string;
  faculty: string;
  academic_year: string;
  major: string;
}

export type ApplicantInfoErrors = Partial<
  Record<keyof ApplicantInfoValues | 'cv', string>
>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createInitialApplicantInfo = (
  user?: User | null
): ApplicantInfoValues => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  university: user?.university ?? '',
  faculty: user?.faculty ?? '',
  academic_year:
    user?.academic_year !== undefined && user?.academic_year !== null
      ? String(user.academic_year)
      : '',
  major: user?.major || 'General',
});

export const validateApplicantInfo = (
  values: ApplicantInfoValues,
  options: {
    requiresCv: boolean;
    hasAccountCv: boolean;
    pendingCvFile: File | null;
  }
): ApplicantInfoErrors => {
  const errors: ApplicantInfoErrors = {};
  if (!values.name.trim()) errors.name = 'Full name is required';
  if (!values.email.trim()) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address';
  }
  if (!values.phone.trim()) errors.phone = 'Phone number is required';
  if (!values.university.trim()) errors.university = 'University is required';
  if (!values.faculty.trim()) errors.faculty = 'Faculty is required';
  const year = Number(values.academic_year);
  if (!values.academic_year || isNaN(year) || year < 1 || year > 7) {
    errors.academic_year = 'Academic year is required';
  }
  if (options.requiresCv && !options.hasAccountCv && !options.pendingCvFile) {
    errors.cv = 'Please upload your CV (PDF)';
  }
  return errors;
};

export const toGuestApplicantPayload = (
  values: ApplicantInfoValues,
  uploadedCvKey?: string
): GuestApplicantInfo => ({
  name: values.name.trim(),
  email: values.email.trim().toLowerCase(),
  phone: values.phone.trim(),
  university: values.university.trim(),
  faculty: values.faculty.trim(),
  academic_year: Number(values.academic_year),
  major: values.major.trim() || 'General',
  ...(uploadedCvKey ? { cv_file_key: uploadedCvKey } : {}),
});

interface ApplicantInfoFieldsProps {
  values: ApplicantInfoValues;
  errors: ApplicantInfoErrors;
  onChange: (field: keyof ApplicantInfoValues, value: string) => void;
  isAuthenticated: boolean;
  requiresCv: boolean;
  hasAccountCv: boolean;
  pendingCvFile: File | null;
  onCvFileChange: (file: File | null, error?: string) => void;
  onSignInClick?: () => void;
  disabled?: boolean;
  isDark: boolean;
  idPrefix?: string;
}

export const ApplicantInfoFields: React.FC<ApplicantInfoFieldsProps> = ({
  values,
  errors,
  onChange,
  isAuthenticated,
  requiresCv,
  hasAccountCv,
  pendingCvFile,
  onCvFileChange,
  onSignInClick,
  disabled = false,
  isDark,
  idPrefix = 'applicant',
}) => {
  const [isReadingCv, setIsReadingCv] = useState(false);

  const universityOptions = UniversityList.includes(values.university) || !values.university
    ? UniversityList
    : [values.university, ...UniversityList];

  const facultyOptions = FacultyList.includes(values.faculty) || !values.faculty
    ? FacultyList
    : [values.faculty, ...FacultyList];

  const departments = getDepartmentsForFaculty(values.faculty);
  const departmentOptions =
    values.major && !departments.includes(values.major)
      ? [values.major, ...departments]
      : departments;

  const handleCvSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const picked = input.files?.[0];
    if (!picked) return;

    const isPdf =
      picked.type === 'application/pdf' ||
      picked.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      input.value = '';
      onCvFileChange(null, 'CV must be a PDF file');
      return;
    }

    if (picked.size > 5 * 1024 * 1024) {
      input.value = '';
      onCvFileChange(null, 'CV file size must be less than 5 MB');
      return;
    }

    setIsReadingCv(true);
    try {
      const localCopy = await makeLocalFileCopy(picked);
      onCvFileChange(localCopy);
    } catch (error) {
      input.value = '';
      onCvFileChange(
        null,
        error instanceof FileReadError
          ? error.message
          : 'Could not read this file.'
      );
    } finally {
      setIsReadingCv(false);
    }
  };

  return (
    <div
      className={`p-4 sm:p-5 rounded-xl border space-y-4 ${
        isDark
          ? 'border-gray-700 bg-gray-800/50'
          : 'border-gray-200 bg-gray-50/80'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4
            className={`text-sm font-semibold ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            Your Information
          </h4>
          <p
            className={`text-xs mt-0.5 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            {isAuthenticated
              ? 'Auto-filled from your account — you can review or edit any field for this submission.'
              : 'No account needed — fill in your details below to register.'}
          </p>
        </div>

        {!isAuthenticated && onSignInClick && (
          <button
            type="button"
            onClick={onSignInClick}
            className={`text-xs font-semibold underline underline-offset-2 ${
              isDark
                ? 'text-blue-400 hover:text-blue-300'
                : 'text-primary hover:text-primary/80'
            }`}
          >
            Have an account? Sign in to auto-fill
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          id={`${idPrefix}-name`}
          label="Full Name *"
          placeholder="Ahmed Ali"
          value={values.name}
          onChange={e => onChange('name', e.target.value)}
          error={errors.name}
          disabled={disabled}
          darkMode={isDark}
        />
        <InputField
          id={`${idPrefix}-email`}
          type="email"
          label="Email Address *"
          placeholder="ahmed@example.com"
          value={values.email}
          onChange={e => onChange('email', e.target.value)}
          error={errors.email}
          disabled={disabled}
          darkMode={isDark}
        />
        <InputField
          id={`${idPrefix}-phone`}
          type="tel"
          label="Phone Number *"
          placeholder="+201001234567"
          value={values.phone}
          onChange={e => onChange('phone', e.target.value)}
          error={errors.phone}
          disabled={disabled}
          darkMode={isDark}
        />
        <Select
          id={`${idPrefix}-university`}
          label="University *"
          value={values.university}
          onChange={e => onChange('university', e.target.value)}
          options={universityOptions.map(u => ({ value: u, label: u }))}
          placeholder="Select university"
          error={errors.university}
          disabled={disabled}
          darkMode={isDark}
        />
        <Select
          id={`${idPrefix}-faculty`}
          label="Faculty *"
          value={values.faculty}
          onChange={e => onChange('faculty', e.target.value)}
          options={facultyOptions.map(f => ({ value: f, label: f }))}
          placeholder="Select faculty"
          error={errors.faculty}
          disabled={disabled}
          darkMode={isDark}
        />
        <Select
          id={`${idPrefix}-academic-year`}
          label="Academic Year *"
          value={values.academic_year}
          onChange={e => onChange('academic_year', e.target.value)}
          options={Array.from({ length: 5 }, (_, i) => ({
            value: String(i + 1),
            label: `Year ${i + 1}`,
          }))}
          placeholder="Select year"
          error={errors.academic_year}
          disabled={disabled}
          darkMode={isDark}
        />
        <div className="sm:col-span-2">
          <Select
            id={`${idPrefix}-major`}
            label="Department / Major"
            value={values.major}
            onChange={e => onChange('major', e.target.value)}
            options={departmentOptions.map(d => ({ value: d, label: d }))}
            placeholder="Select department"
            error={errors.major}
            disabled={disabled}
            darkMode={isDark}
          />
        </div>
      </div>

      {requiresCv && (
        <div className="pt-1">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor={`${idPrefix}-cv`}
              className={`block text-sm font-medium ${
                isDark ? 'text-gray-200' : 'text-gray-700'
              }`}
            >
              CV (PDF) {hasAccountCv ? '' : '*'}
            </label>
            {hasAccountCv && !pendingCvFile && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                ✓ Using your profile CV (optional to replace)
              </span>
            )}
          </div>
          <input
            id={`${idPrefix}-cv`}
            type="file"
            accept=".pdf,application/pdf"
            disabled={disabled || isReadingCv}
            onChange={handleCvSelect}
            className={`block w-full text-sm ${
              isDark
                ? 'text-gray-300 file:bg-gray-700 file:text-gray-200'
                : 'text-gray-600 file:bg-gray-100 file:text-gray-700'
            } file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold hover:file:bg-opacity-80 transition-colors cursor-pointer disabled:opacity-50`}
          />
          {pendingCvFile && (
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Selected: {pendingCvFile.name}
            </p>
          )}
          {errors.cv && (
            <p className="mt-1 text-xs text-red-500">{errors.cv}</p>
          )}
        </div>
      )}
    </div>
  );
};
