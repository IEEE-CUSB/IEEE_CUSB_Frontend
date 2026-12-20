import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiCheckCircle,
  HiChevronDown,
  HiInformationCircle,
  HiLightningBolt,
  HiAcademicCap,
} from 'react-icons/hi';
import type { WorkshopContent } from '@/shared/types/workshops';

interface WorkshopDetailsContentProps {
  about: string;
  content?: string | WorkshopContent[];
  learningPoints?: string[];
  prerequisites?: string[];
  darkMode?: boolean;
}

export const WorkshopDetailsContent = ({
  about,
  content,
  learningPoints,
  prerequisites,
  darkMode,
}: WorkshopDetailsContentProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleSection = (index: number) => {
    setOpenIndex(prev => (prev === index ? null : index));
  };
  return (
    <div className="space-y-8">
      {/* About Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className={`rounded-2xl shadow-lg p-8 ${
          darkMode ? 'bg-gray-800' : 'bg-white'
        }`}
      >
        <div className="flex items-center gap-3 mb-6">
          <div
            className={`p-2 rounded-lg ${
              darkMode ? 'bg-blue-900/40' : 'bg-blue-50'
            }`}
          >
            <HiInformationCircle
              className={`w-6 h-6 ${
                darkMode ? 'text-blue-300' : 'text-blue-600'
              }`}
            />
          </div>
          <h2
            className={`text-2xl font-bold ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}
          >
            About this Workshop
          </h2>
        </div>

        <div
          className={`prose prose-lg max-w-none leading-relaxed space-y-4 ${
            darkMode ? 'text-gray-300' : 'text-gray-700'
          }`}
        >
          {about.split('\n\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </motion.div>

      {/* Workshop Content Section */}
      {content && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className={`rounded-2xl shadow-lg p-8 ${
            darkMode ? 'bg-gray-800' : 'bg-white'
          }`}
        >
          <div className="flex items-center gap-3 mb-6">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? 'bg-blue-900/40' : 'bg-blue-50'
              }`}
            >
              <HiAcademicCap
                className={`w-6 h-6 ${
                  darkMode ? 'text-blue-300' : 'text-blue-600'
                }`}
              />
            </div>
            <h2
              className={`text-2xl font-bold ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}
            >
              Workshop Content
            </h2>
          </div>

          <div className="space-y-4">
            {typeof content === 'string' ? (
              <div
                className={`prose prose-lg max-w-none leading-relaxed space-y-4 ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}
              >
                {content.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : content.length > 0 ? (
              content.map((section, index) => {
                const isOpen = openIndex === index;
                return (
                  <div
                    key={section.sectionTitle}
                    className={`rounded-3xl border ${
                      darkMode
                        ? 'border-gray-700 bg-gray-900/40'
                        : 'border-gray-200 bg-white'
                    } overflow-hidden transition-shadow duration-200 hover:shadow-lg`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSection(index)}
                      className={`w-full flex items-center justify-between gap-3 px-6 py-5 text-left ${
                        darkMode ? 'text-gray-100' : 'text-gray-900'
                      }`}
                    >
                      <span className="text-lg font-semibold">
                        {section.sectionTitle}
                      </span>
                      <HiChevronDown
                        className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        } ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <div
                            className={`px-6 pb-5 ${
                              darkMode ? 'text-gray-300' : 'text-gray-600'
                            }`}
                          >
                            <ul className="space-y-3 pl-2 sm:pl-4 text-sm sm:text-base">
                              {section.subSection.map((item, subIndex) => (
                                <li key={`${item}-${subIndex}`} className="flex items-start gap-3">
                                  <HiCheckCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${darkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : null}
          </div>
        </motion.div>
      )}

      {/* Learning Points Section */}
      {learningPoints && learningPoints.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-50 dark:bg-green-900/40 rounded-lg">
              <HiLightningBolt className="w-6 h-6 text-green-600 dark:text-green-300" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              What You Will Learn
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {learningPoints.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-green-50 to-transparent hover:from-green-100 dark:from-green-900/10 dark:hover:from-green-900/20 transition-all duration-200"
              >
                <HiCheckCircle className="w-6 h-6 text-green-600 dark:text-green-300 flex-shrink-0 mt-0.5" />
                <p className="text-gray-800 dark:text-gray-200 font-medium">
                  {point}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Prerequisites Section */}
      {prerequisites && prerequisites.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-2xl shadow-lg p-8 border-l-4 border-amber-500"
        >
          <div className="flex items-start gap-3 mb-6">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg">
              <HiInformationCircle className="w-6 h-6 text-amber-600 dark:text-amber-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Prerequisites
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                {prerequisites[0]}
              </p>
            </div>
          </div>

          {prerequisites.length > 1 && (
            <ul className="space-y-2 ml-14">
              {prerequisites.slice(1).map((prereq, index) => (
                <li
                  key={index}
                  className="text-gray-700 dark:text-gray-300 flex items-start gap-2"
                >
                  <span className="text-amber-600 dark:text-amber-300 mt-1">
                    •
                  </span>
                  <span>{prereq}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </div>
  );
};
