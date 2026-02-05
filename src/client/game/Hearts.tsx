interface HeartsProps {
  hearts: number;
  maxHearts: number;
}

export const Hearts = ({ hearts, maxHearts }: HeartsProps) => {
  return (
    <div className="flex gap-1">
      {Array.from({ length: maxHearts }).map((_, index) => (
        <span
          key={index}
          className={`text-2xl ${index < hearts ? 'text-red-500' : 'text-gray-300'}`}
        >
          ♥
        </span>
      ))}
    </div>
  );
};
