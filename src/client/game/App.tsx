import { useState, useRef, useEffect } from 'react';
import { DEMO_PUZZLE, GRID_SIZE, MAX_HEARTS, PuzzleTile } from './puzzles';
import { Tile } from './Tile';
import { Hearts } from './Hearts';
import { GameOver } from './GameOver';
import { QuestionModal } from './QuestionModal';

// Fallback image if no post image is available
const FALLBACK_IMAGE_URL = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee';

/**
 * Interface for the daily puzzle API response
 */
interface DailyPuzzleResponse {
  imageUrl: string;
  uploader: string;
}

/**
 * Game modes
 */
type GameMode = 'upload' | 'play';

/**
 * Devvit Context type (simplified)
 */
interface DevvitContext {
  postId?: string;
  username?: string;
  reddit?: {
    uploadMedia: (options: { mediaType: string; content: Uint8Array }) => Promise<{ mediaUrl?: string }>;
  };
}

/**
 * Props for App component
 */
interface AppProps {
  context?: DevvitContext;
}

/**
 * Upload Screen Component - allows post author to upload an image
 */
const UploadScreen = ({ onUploadComplete, context }: { onUploadComplete: (url: string) => void; context?: DevvitContext | undefined }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Convert file to Uint8Array
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);

      console.log("Starting upload...", bytes.length, "bytes");

      // Upload to Reddit via Devvit
      if (context?.reddit?.uploadMedia) {
        const media = await context.reddit.uploadMedia({
          mediaType: "image",
          content: bytes,
        });

        console.log("Upload response:", media);

        if (media?.mediaUrl) {
          onUploadComplete(media.mediaUrl);
        } else {
          setError('Upload failed. No URL returned.');
        }
      } else {
        console.error("reddit.uploadMedia not available on context");
        setError('Upload API not available. Please try again.');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">PUZZORA</h1>
        <p className="text-gray-600 mb-8">
          Upload an image to create a puzzle for others to solve!
        </p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
        />

        <button
          onClick={handleButtonClick}
          disabled={uploading}
          className={`px-6 py-3 rounded-lg font-semibold text-white ${
            uploading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600'
          }`}
        >
          {uploading ? 'Uploading...' : '📷 Upload Image'}
        </button>

        <p className="text-gray-400 text-sm mt-6">
          Only you can upload images for this puzzle.
        </p>
      </div>
    </div>
  );
};

/**
 * Main Game App component
 */
export default function App({ context }: AppProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<GameMode>('upload');
  const [tiles, setTiles] = useState<PuzzleTile[]>(
    DEMO_PUZZLE.map((t) => ({ ...t, revealed: false }))
  );
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  const [selectedTile, setSelectedTile] = useState<PuzzleTile | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [uploader, setUploader] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Load saved image on mount
  useEffect(() => {
    const loadSavedImage = async () => {
      const postId = context?.postId;
      if (!postId) {
        console.log("No postId in context");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/puzzle-image?postId=${postId}`);
        if (response.ok) {
          const data = await response.json();
          if (data.imageUrl) {
            setImageUrl(data.imageUrl);
            setUploader(data.uploader || '');
            setMode('play');
          }
        }
      } catch (err) {
        console.error('Error loading saved image:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSavedImage();
  }, [context]);

  const handleUploadComplete = async (url: string) => {
    const postId = context?.postId;
    if (!postId) {
      console.error("No postId available");
      return;
    }

    try {
      // Save image URL to server
      const response = await fetch('/api/save-puzzle-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          imageUrl: url,
          uploader: context?.username || 'anonymous',
        }),
      });

      if (response.ok) {
        setImageUrl(url);
        setUploader(context?.username || 'anonymous');
        setMode('play');
      }
    } catch (err) {
      console.error('Error saving image:', err);
    }
  };

  const handleTileClick = (tile: PuzzleTile) => {
    if (tile.revealed || gameOver) return;
    setSelectedTile(tile);
  };

  const handleAnswer = (answerIndex: number) => {
    if (!selectedTile) return;

    if (answerIndex === selectedTile.correctIndex) {
      // Correct answer - reveal tile
      setTiles((prev) =>
        prev.map((t) =>
          t.id === selectedTile.id ? { ...t, revealed: true } : t
        )
      );
      setSelectedTile(null);

      // Check for win
      const allRevealed = tiles.every((t) => t.revealed);
      if (allRevealed) {
        setGameOver(true);
      }
    } else {
      // Wrong answer - lose a heart
      setHearts((prev) => prev - 1);
      setSelectedTile(null);

      // Check for game over
      if (hearts - 1 <= 0) {
        setGameOver(true);
      }
    }
  };

  const handleRestart = () => {
    setTiles(DEMO_PUZZLE.map((t) => ({ ...t, revealed: false })));
    setHearts(MAX_HEARTS);
    setGameOver(false);
  };

  const handleTryAnother = () => {
    handleRestart();
  };

  const handleCloseModal = () => {
    setSelectedTile(null);
  };

  const revealedCount = tiles.filter((t) => t.revealed).length;
  const allRevealed = tiles.every((t) => t.revealed);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">
        <p className="text-gray-500">Loading puzzle...</p>
      </div>
    );
  }

  // Show upload screen if no image
  if (mode === 'upload' || !imageUrl) {
    return <UploadScreen onUploadComplete={handleUploadComplete} context={context} />;
  }

  // Show puzzle game
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Header with hearts */}
      <div className="flex justify-between items-center mb-6 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-800">PUZZORA</h1>
        <Hearts hearts={hearts} maxHearts={MAX_HEARTS} />
      </div>

      {/* Progress indicator */}
      <div className="text-center text-gray-600 mb-4">
        {revealedCount} / {tiles.length} tiles solved
      </div>

      {/* Game grid - gap: 4px during game, 0px when complete */}
      <div
        className={`max-w-md mx-auto ${
          allRevealed ? 'grid grid-cols-3 gap-0' : 'grid grid-cols-3 gap-1'
        }`}
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
        }}
      >
        {tiles.map((tile) => (
          <Tile
            key={tile.id}
            tile={tile}
            imageUrl={imageUrl!}
            gridSize={GRID_SIZE}
            onClick={() => handleTileClick(tile)}
          />
        ))}
      </div>

      {/* Uploader credit - only shown when puzzle is complete */}
      {allRevealed && uploader && (
        <div className="text-center mt-4">
          <p className="text-gray-600 text-sm">
            Image by{' '}
            <span className="font-semibold text-blue-600">
              u/{uploader}
            </span>
          </p>
        </div>
      )}

      {/* Question modal */}
      {selectedTile && (
        <QuestionModal
          tile={selectedTile}
          onAnswer={handleAnswer}
          onClose={handleCloseModal}
        />
      )}

      {/* Win modal */}
      {gameOver && allRevealed && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 text-center max-w-sm mx-4">
            <h2 className="text-2xl font-bold text-green-600 mb-2">You Won!</h2>
            <p className="text-gray-600 mb-6">
              Congratulations! You solved all {tiles.length} puzzles!
            </p>
            <button
              onClick={handleRestart}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors w-full"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Game over modal */}
      {gameOver && !allRevealed && (
        <GameOver onRestart={handleRestart} onTryAnother={handleTryAnother} />
      )}
    </div>
  );
}
