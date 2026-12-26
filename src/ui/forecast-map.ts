import type { Language, QuakeEvent } from "../types/quake.js";
import {
  MUTED,
  PANEL,
  PANEL_INNER,
  composeImage,
  createProjection,
  drawLand,
  drawOrigin,
  fitName,
  text,
  type Point
} from "./map-canvas.js";
import { getTexts } from "./texts/index.js";

const MARGIN = 75;
const SPAN = 5;
/** Unlike warnings, shaking reports and intensities. */
const FORECAST = { fill: "#7048e8", text: "#ffffff" };

/** Shows the estimated hypocenter only: predicted strength must not be shown to the public. */
export function buildForecastMapSvg({ eew, occurredAt }: QuakeEvent, language: Language): string | null {
  if (!eew || eew.latitude === null || eew.longitude === null) {
    return null;
  }

  const { map, place, warning } = getTexts(language);
  const origin: Point = [eew.longitude, eew.latitude];
  const projection = createProjection([origin], MARGIN, SPAN);
  const title = fitName(map.warningTitle, PANEL_INNER - 36, 44, 34);
  const name = fitName(eew.hypocenterName ? place(eew.hypocenterName) : map.unknownOrigin, PANEL_INNER);

  return composeImage({
    map: drawLand(projection) + drawOrigin({ x: projection.x(origin[0]), y: projection.y(origin[1]) }),
    panel: [
      `<rect x="32" y="32" width="${PANEL_INNER}" height="214" rx="18" fill="${FORECAST.fill}"/>`,
      ...title.lines.map((line, index) =>
        text(PANEL / 2, (title.lines.length > 1 ? 88 : 116) + index * 46, title.size, line, { bold: true, middle: true })
      ),
      text(PANEL / 2, 200, 48, map.forecast, { bold: true, middle: true }),
      text(32, 302, 26, warning.hypocenter, { fill: MUTED }),
      ...name.lines.map((line, index) =>
        text(32, (name.lines.length > 1 ? 338 : 350) + index * 35, name.size, line, { bold: true })
      ),
      text(32, 432, 26, map.estimatedTime, { fill: MUTED }),
      text(32, 476, 33, map.moment(occurredAt), { bold: true }),
      ...map.forecastNotes.map((line, index) => text(32, 546 + index * 32, 24, line, { fill: MUTED })),
      text(32, 646, 20, map.credit, { fill: MUTED })
    ].join(""),
    legend: { items: [{ label: warning.hypocenter, fill: "#e03131", text: "#ffffff", isCurrent: false }] }
  });
}
