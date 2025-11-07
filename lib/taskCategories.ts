export const taskCategories = [
  {
    id: 'email-writing',
    name: 'Email & Letter Writing',
    description: 'Professional emails, business letters, and correspondence',
    icon: '✉️',
    color: 'blue'
  },
  {
    id: 'content-creation',
    name: 'Content Creation & Copywriting',
    description: 'Articles, blogs, social media posts, and marketing copy',
    icon: '✍️',
    color: 'purple'
  },
  {
    id: 'technical-writing',
    name: 'Technical Writing & Documentation',
    description: 'User guides, API docs, technical specifications',
    icon: '📄',
    color: 'indigo'
  },
  {
    id: 'design-graphics',
    name: 'Design & Graphics',
    description: 'Logo design, branding, illustrations, and visual assets',
    icon: '🎨',
    color: 'pink'
  },
  {
    id: 'data-analysis',
    name: 'Data Analysis & Visualization',
    description: 'Data processing, charts, dashboards, and insights',
    icon: '📊',
    color: 'green'
  },
  {
    id: 'communication',
    name: 'Communication & Presentation',
    description: 'Presentations, pitch decks, and communication materials',
    icon: '🎤',
    color: 'orange'
  },
  {
    id: 'digital-marketing',
    name: 'Digital Marketing & SEO',
    description: 'SEO optimization, ad campaigns, and marketing strategies',
    icon: '📈',
    color: 'cyan'
  },
  {
    id: 'media-editing',
    name: 'Image & Video Editing',
    description: 'Photo editing, video production, and multimedia content',
    icon: '🎬',
    color: 'red'
  }
];

export type TaskCategory = typeof taskCategories[number]['id'];

export function getCategoryById(id: string) {
  return taskCategories.find(cat => cat.id === id);
}

export function getCategoryColor(id: string): string {
  const category = getCategoryById(id);
  const colorMap: Record<string, string> = {
    blue: 'border-blue-500 hover:border-blue-600',
    purple: 'border-purple-500 hover:border-purple-600',
    indigo: 'border-indigo-500 hover:border-indigo-600',
    pink: 'border-pink-500 hover:border-pink-600',
    green: 'border-green-500 hover:border-green-600',
    orange: 'border-orange-500 hover:border-orange-600',
    cyan: 'border-cyan-500 hover:border-cyan-600',
    red: 'border-red-500 hover:border-red-600'
  };
  return colorMap[category?.color || 'blue'] || colorMap.blue;
}

export function getCategoryRingColor(id: string): string {
  const category = getCategoryById(id);
  const colorMap: Record<string, string> = {
    blue: 'hover:ring-blue-300/50',
    purple: 'hover:ring-purple-300/50',
    indigo: 'hover:ring-indigo-300/50',
    pink: 'hover:ring-pink-300/50',
    green: 'hover:ring-green-300/50',
    orange: 'hover:ring-orange-300/50',
    cyan: 'hover:ring-cyan-300/50',
    red: 'hover:ring-red-300/50'
  };
  return colorMap[category?.color || 'blue'] || colorMap.blue;
}
