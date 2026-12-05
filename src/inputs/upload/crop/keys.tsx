type CropBox = { height: number; width: number; x: number; y: number };

type CropperHandle = {
  getData: () => CropBox;
  move: (x: number, y: number) => unknown;
  setData: (data: Partial<CropBox>) => unknown;
  zoom: (ratio: number) => unknown;
};

const STEP = 1;

const COARSE_STEP = 10;

const MOVES: Record<string, [number, number]> = {
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
};

function handleCropKey(cropper: CropperHandle | null, event: KeyboardEvent): boolean {
  if (!cropper) return false;
  const move = MOVES[event.key];
  const step = event.shiftKey ? COARSE_STEP : STEP;
  if (move) {
    cropper.move(move[0] * step, move[1] * step);
    return true;
  }
  if (event.key === "+" || event.key === "=") {
    cropper.zoom(0.1);
    return true;
  }
  if (event.key === "-" || event.key === "_") {
    cropper.zoom(-0.1);
    return true;
  }
  return false;
}

export { handleCropKey };
export type { CropBox, CropperHandle };
