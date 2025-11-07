interface DividerProps {
  text?: string;
}

export default function Divider({ text = 'OR' }: DividerProps) {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-zinc-300 dark:border-zinc-700"></div>
      </div>
      <div className="relative flex justify-center text-sm">
        <span className="px-4 bg-white dark:bg-black text-zinc-500 dark:text-zinc-400">
          {text}
        </span>
      </div>
    </div>
  );
}
