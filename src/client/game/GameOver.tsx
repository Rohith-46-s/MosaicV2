interface GameOverProps {
  onRestart: () => void;
  onTryAnother: () => void;
}

export const GameOver = ({ onRestart, onTryAnother }: GameOverProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 text-center max-w-sm mx-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Game Over!</h2>
        <p className="text-gray-600 mb-6">You ran out of hearts.</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onRestart}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Restart Puzzle
          </button>
          <button
            onClick={onTryAnother}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Try Another Puzzle
          </button>
        </div>
      </div>
    </div>
  );
};
