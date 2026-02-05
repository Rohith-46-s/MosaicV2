import { PuzzleTile } from './puzzles';

interface TileProps {
  tile: PuzzleTile;
  imageUrl: string;
  gridSize: number;
  onClick: () => void;
}

/**
 * Computes the background position for a tile in a grid
 * @param index - Zero-based index of the tile
 * @param gridSize - Number of tiles per row (3 for 3x3)
 * @returns CSS background-position value
 */
const getBackgroundPosition = (index: number, gridSize: number): string => {
  const col = index % gridSize;
  const row = Math.floor(index / gridSize);
  const percentage = 100 / (gridSize - 1);
  return `${col * percentage}% ${row * percentage}%`;
};

/**
 * Gets zero-based index from tile id
 */
const getIndexFromId = (id: number): number => id - 1;

export const Tile = ({ tile, imageUrl, gridSize, onClick }: TileProps) => {
  const index = getIndexFromId(tile.id);
  const bgPosition = getBackgroundPosition(index, gridSize);
  const bgSize = `${gridSize * 100}% ${gridSize * 100}%`;

  // Background styles are ALWAYS applied to the container
  const tileStyle: React.CSSProperties = {
    backgroundImage: `url(${imageUrl})`,
    backgroundSize: bgSize,
    backgroundPosition: bgPosition,
    backgroundRepeat: 'no-repeat',
  };

  return (
    <button
      onClick={onClick}
      disabled={tile.revealed}
      className={`w-full aspect-square relative ${
        tile.revealed ? 'cursor-default' : 'transition-transform active:scale-95'
      }`}
      style={tileStyle}
    >
      {/* Overlay is ONLY rendered when tile is NOT solved */}
      {!tile.revealed && (
        <div className="absolute inset-0 bg-[rgba(0,0,0,0.55)]" />
      )}
    </button>
  );
};
