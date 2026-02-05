import { PuzzleTile } from './puzzles';

interface QuestionModalProps {
  tile: PuzzleTile;
  onAnswer: (index: number) => void;
  onClose: () => void;
}

export const QuestionModal = ({ tile, onAnswer, onClose }: QuestionModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          {tile.question}
        </h3>
        <div className="flex flex-col gap-2">
          {tile.options.map((option, index) => (
            <button
              key={index}
              onClick={() => onAnswer(index)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg text-left transition-colors"
            >
              {String.fromCharCode(65 + index)}. {option}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-4 text-gray-500 hover:text-gray-700 text-sm w-full text-center"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
