import { motion } from 'framer-motion';
import { HiTag } from 'react-icons/hi';

interface WorkshopDetailsBannerProps {
  title: string;
  description: string;
  image: string;
  category?: string | { id: string; name: string; type: string } | null;
  categoryBadge: string;
  darkMode?: boolean;
}

export const WorkshopDetailsBanner = ({
  title,
  description,
  image,
  category,
  categoryBadge,
  darkMode,
}: WorkshopDetailsBannerProps) => {
  const getCategoryColor = (category: string) => {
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
        return darkMode
          ? 'bg-gray-700 text-gray-200'
          : 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`relative rounded-3xl overflow-hidden shadow-lg md:shadow-2xl md:bg-gray-900 ${
        darkMode ? 'bg-gray-800' : 'bg-white'
      }`}
    >
      {/* Banner Image */}
      <div className="relative md:h-[400px] overflow-hidden md:bg-gradient-to-br md:from-gray-800 md:to-gray-900">
        <motion.img
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          src={image}
          alt={title}
          className="w-full h-auto max-h-[32rem] object-contain md:h-full md:max-h-none md:object-cover md:opacity-80"
        />

        {/* Gradient Overlay */}
        <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* Content */}
        <div className="flex flex-col p-5 md:absolute md:inset-0 md:justify-end md:p-12">
          {/* Category Badge */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-3 md:mb-4"
          >
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-2 rounded-full text-xs md:text-sm font-semibold backdrop-blur-md ${getCategoryColor(typeof category === "string" ? category : (category?.name || ""))}`}
            >
              <HiTag className="w-4 h-4" />
              {categoryBadge}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className={`text-2xl md:text-5xl font-bold md:text-white md:mb-4 leading-tight ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}
          >
            {title}
          </motion.h1>

          {/* Description — phones already show it under "About" */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="hidden md:block text-lg text-gray-200 max-w-3xl leading-relaxed"
          >
            {description}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
};
