import { motion } from 'framer-motion';
import { HiTag } from 'react-icons/hi';

interface DetailsBannerProps {
  title: string;
  image: string;
  category: string;
  categoryBadge: string;
  darkMode?: boolean;
}

const getCategoryColor = (category: string, darkMode?: boolean) => {
  switch (category.toLowerCase()) {
    case 'technical':
      return darkMode
        ? 'bg-blue-900/40 text-blue-300'
        : 'bg-blue-100 text-blue-700';
    case 'non-technical':
      return darkMode
        ? 'bg-purple-900/40 text-purple-300'
        : 'bg-purple-100 text-purple-700';
    case 'social':
      return darkMode
        ? 'bg-orange-900/40 text-orange-300'
        : 'bg-orange-100 text-orange-700';
    default:
      return darkMode ? 'bg-gray-700 text-gray-200' : 'bg-gray-100 text-gray-700';
  }
};

/**
 * Top of an event or workshop page: the whole image, with the category and
 * title under it. The description is in the "About" section below.
 */
export const DetailsBanner = ({
  title,
  image,
  category,
  categoryBadge,
  darkMode,
}: DetailsBannerProps) => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: 'easeOut' }}
    className={`rounded-3xl overflow-hidden shadow-lg ${
      darkMode ? 'bg-gray-800' : 'bg-white'
    }`}
  >
    <div className="relative overflow-hidden">
      {/* Fills the sides when the image is too tall to take the full width */}
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60"
      />
      <img
        src={image}
        alt={title}
        className="relative w-full h-auto max-h-[36rem] object-contain"
      />
    </div>

    <div className="p-5 md:p-8">
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full text-xs md:text-sm font-semibold ${getCategoryColor(category, darkMode)}`}
      >
        <HiTag className="w-4 h-4" />
        {categoryBadge}
      </span>
      <h1
        className={`text-2xl md:text-4xl font-bold leading-tight ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}
      >
        {title}
      </h1>
    </div>
  </motion.div>
);
