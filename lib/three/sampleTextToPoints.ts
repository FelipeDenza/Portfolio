export interface TextSampleOptions {
  text: string;
  fontFamily: string;
  fontWeight?: string | number;
  fontSizePx: number;
  /** Pixel stride when scanning the rendered glyph mask — lower = denser points. */
  sampleStep?: number;
}

export interface TextSampleResult {
  /** Centered, y-up coordinates in em units (divide by fontSizePx), z=0. */
  positions: Float32Array;
  count: number;
}

/**
 * Renders text to an offscreen 2D canvas and samples the lit pixels into a
 * flat position buffer — the standard "canvas mask -> point cloud" technique
 * for particle-text effects. Caller must ensure the font is already loaded
 * (e.g. via document.fonts.ready) or this silently falls back to a system font.
 */
export function sampleTextToPoints({
  text,
  fontFamily,
  fontWeight = 400,
  fontSizePx,
  sampleStep = 3,
}: TextSampleOptions): TextSampleResult {
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  if (!measureCtx) return { positions: new Float32Array(0), count: 0 };

  const font = `${fontWeight} ${fontSizePx}px ${fontFamily}`;
  measureCtx.font = font;
  const textWidth = measureCtx.measureText(text).width;
  const padding = fontSizePx * 0.3;
  const canvasWidth = Math.ceil(textWidth + padding * 2);
  const canvasHeight = Math.ceil(fontSizePx * 1.4 + padding * 2);

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { positions: new Float32Array(0), count: 0 };

  ctx.fillStyle = "#fff";
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);

  const { data } = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  const points: number[] = [];

  for (let y = 0; y < canvasHeight; y += sampleStep) {
    for (let x = 0; x < canvasWidth; x += sampleStep) {
      const alpha = data[(y * canvasWidth + x) * 4 + 3];
      if (alpha > 128) {
        points.push((x - canvasWidth / 2) / fontSizePx, -(y - canvasHeight / 2) / fontSizePx, 0);
      }
    }
  }

  return { positions: new Float32Array(points), count: points.length / 3 };
}
