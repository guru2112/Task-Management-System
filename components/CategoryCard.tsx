import { taskCategories, getCategoryColor, getCategoryRingColor } from '@/lib/taskCategories';

interface CategoryCardProps {
  category: typeof taskCategories[number];
  taskCount: number;
  onClick: () => void;
}

export default function CategoryCard({ category, taskCount, onClick }: CategoryCardProps) {
  return (
    <button
      onClick={onClick}
      className={`group relative bg-white/30 backdrop-blur-2xl p-6 rounded-3xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_32px_0_rgba(167,139,250,0.37)] hover:-translate-y-1 text-left shadow-[0_4px_16px_0_rgba(0,0,0,0.1)] ${getCategoryColor(category.id)}`}
      style={{
        background: 'rgba(255, 255, 255, 0.25)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
      }}
    >
      {/* Glass shine effect */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/40 via-white/5 to-transparent opacity-50 pointer-events-none"></div>
      
      {/* Hover glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-200/20 via-blue-200/10 to-pink-200/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl pointer-events-none"></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <span className="text-5xl transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">{category.icon}</span>
          <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-gray-700 shadow-sm">
            {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
          </span>
        </div>
        <h3 className="font-bold text-xl mb-2 text-gray-900 group-hover:text-purple-600 transition-colors">{category.name}</h3>
        <p className="text-sm text-gray-600 leading-relaxed">{category.description}</p>
      </div>
    </button>
  );
}
