import { motion } from 'framer-motion';
import {
  HiCheckCircle,
  HiExternalLink,
  HiInformationCircle,
  HiLightningBolt,
  HiUserCircle,
  HiUserGroup,
} from 'react-icons/hi';
import type { EventSpeaker } from '@/shared/types/events.types';

interface EventDetailsContentProps {
  about: string;
  learningPoints?: string[];
  prerequisites?: string[];
  speakers?: EventSpeaker[];
  hosts?: string[] | null;
  cosponsors?: string[] | null;
  tags?: string[];
  darkMode?: boolean;
}

export const EventDetailsContent = ({
  about,
  learningPoints,
  prerequisites,
  speakers,
  hosts,
  cosponsors,
  tags,
  darkMode,
}: EventDetailsContentProps) => {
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
            About this Event
          </h2>
        </div>

        <div
          className={`prose prose-lg max-w-none leading-relaxed space-y-4 ${
            darkMode ? 'text-gray-300' : 'text-gray-700'
          }`}
        >
          {about.split('\n\n').map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Hosts, Co-sponsors & Tags */}
        {((hosts && hosts.length > 0) ||
          (cosponsors && cosponsors.length > 0) ||
          (tags && tags.length > 0)) && (
          <div
            className={`mt-8 pt-6 border-t space-y-4 ${
              darkMode ? 'border-gray-700' : 'border-gray-200'
            }`}
          >
            {hosts && hosts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold uppercase tracking-wide mr-1 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  Hosted by:
                </span>
                {hosts.map((host) => (
                  <span
                    key={host}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      darkMode
                        ? 'bg-blue-900/40 text-blue-200'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {host}
                  </span>
                ))}
              </div>
            )}

            {cosponsors && cosponsors.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold uppercase tracking-wide mr-1 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  Co-sponsored by:
                </span>
                {cosponsors.map((sponsor) => (
                  <span
                    key={sponsor}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      darkMode
                        ? 'bg-amber-900/30 text-amber-200'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {sponsor}
                  </span>
                ))}
              </div>
            )}

            {tags && tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.slice(0, 12).map((tag) => (
                  <span
                    key={tag}
                    className={`px-2.5 py-0.5 rounded-md text-xs ${
                      darkMode
                        ? 'bg-gray-700/70 text-gray-300'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Speakers Section */}
      {speakers && speakers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className={`rounded-2xl shadow-lg p-8 ${
            darkMode ? 'bg-gray-800' : 'bg-white'
          }`}
        >
          <div className="flex items-center gap-3 mb-6">
            <div
              className={`p-2 rounded-lg ${
                darkMode ? 'bg-purple-900/40' : 'bg-purple-50'
              }`}
            >
              <HiUserGroup
                className={`w-6 h-6 ${
                  darkMode ? 'text-purple-300' : 'text-purple-600'
                }`}
              />
            </div>
            <h2
              className={`text-2xl font-bold ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}
            >
              Speakers
            </h2>
          </div>

          <div className="space-y-6">
            {speakers.map((speaker) => (
              <div
                key={speaker.id}
                className={`p-5 rounded-xl border ${
                  darkMode
                    ? 'bg-gray-900/40 border-gray-700'
                    : 'bg-gray-50/70 border-gray-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  {speaker.image_url ? (
                    <img
                      src={speaker.image_url}
                      alt={speaker.name}
                      className="w-16 h-16 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-gray-700"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center flex-shrink-0">
                      <HiUserCircle className="w-9 h-9 text-white" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-lg font-bold ${
                          darkMode ? 'text-white' : 'text-gray-900'
                        }`}
                      >
                        {speaker.name}
                      </h3>
                      {speaker.profile_url && (
                        <a
                          href={speaker.profile_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 text-xs font-medium hover:underline ${
                            darkMode ? 'text-blue-300' : 'text-primary'
                          }`}
                        >
                          Profile
                          <HiExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {speaker.affiliation && (
                      <p
                        className={`text-sm font-medium mt-0.5 ${
                          darkMode ? 'text-blue-300' : 'text-primary'
                        }`}
                      >
                        {speaker.affiliation}
                      </p>
                    )}

                    {speaker.topic && (
                      <p
                        className={`text-sm font-semibold mt-2 ${
                          darkMode ? 'text-gray-200' : 'text-gray-800'
                        }`}
                      >
                        Topic: {speaker.topic}
                      </p>
                    )}

                    {speaker.topic_description && (
                      <p
                        className={`text-sm mt-1.5 whitespace-pre-line leading-relaxed ${
                          darkMode ? 'text-gray-300' : 'text-gray-600'
                        }`}
                      >
                        {speaker.topic_description}
                      </p>
                    )}

                    {speaker.bio && (
                      <p
                        className={`text-sm mt-2 whitespace-pre-line leading-relaxed ${
                          darkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}
                      >
                        {speaker.bio}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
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
