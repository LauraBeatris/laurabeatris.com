"use client";

import { useMemo, useState } from "react";
import { Ink, penBox, penCircle, penLine, through } from "@/components/sketch";

/**
 * Ten years of studying, at however many hours a day the reader picks. Each
 * extra hour sticks a little less, and pushing past about two hours a day
 * builds strain until a burnout stops you for months and some of it fades.
 * It's a toy model, not data: it draws the shape of the argument.
 */

const MONTHS = 120;
const MIN_HOURS = 1;
const MAX_HOURS = 6;
const STEADY_HOURS = 1;

const WIDTH = 360;
const HEIGHT = 290;
const LEFT = 30;
const RIGHT = 344;
const TOP = 22;
const BOTTOM = 200;
const Y_MAX = 170;
const SLIDER_Y = 254;

type Run = { points: (readonly [number, number])[]; burnouts: number[]; total: number };

function simulate(hours: number): Run {
  let knowledge = 0;
  let strain = 0;
  let resting = 0;
  const burnouts: number[] = [];
  const values: number[] = [];

  for (let month = 0; month <= MONTHS; month++) {
    values.push(knowledge);

    if (resting > 0) {
      resting--;
      knowledge *= 0.985;
      continue;
    }

    knowledge += hours / (1 + 0.25 * hours);
    strain = Math.max(0, strain + hours - 2.2);

    if (strain > 14) {
      burnouts.push(month);
      resting = 7;
      strain = 0;
    }
  }

  return {
    points: values.map((value, month) => [x(month), y(value)] as const),
    burnouts,
    total: values[MONTHS],
  };
}

const x = (month: number) => LEFT + (month / MONTHS) * (RIGHT - LEFT);
const y = (value: number) => BOTTOM - (value / Y_MAX) * (BOTTOM - TOP);
const sliderX = (hours: number) =>
  LEFT + 14 + ((hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * (RIGHT - LEFT - 28);

/** Every second month is plenty for a smooth line, and keeps the pen wobble out of it. */
const line = (run: Run) => through(run.points.filter((_, i) => i % 2 === 0 || i === MONTHS));

const STEADY = simulate(STEADY_HOURS);
const STEADY_LINE = line(STEADY);

const AXES = [penLine(LEFT, TOP - 6, LEFT, BOTTOM, 3), penLine(LEFT, BOTTOM, RIGHT + 4, BOTTOM, 4)];
const YEAR_TICKS = [0, 5, 10].map((year, i) =>
  penLine(x(year * 12), BOTTOM, x(year * 12), BOTTOM + 5, 10 + i),
);
const TRACK = penLine(LEFT + 14, SLIDER_Y, RIGHT - 14, SLIDER_Y, 21);
const HOUR_TICKS = Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => {
  const tx = sliderX(MIN_HOURS + i);

  return penLine(tx, SLIDER_Y - 4, tx, SLIDER_Y + 4, 30 + i);
});

const COPY = {
  en: {
    slider: "Hours of study a day",
    learned: "what sticks",
    years: "years",
    steady: "1h a day",
    burnout: "burnout",
    hint: "Drag the hours.",
    summary: (hours: number, burnouts: number, ahead: boolean | null) =>
      ahead === null
        ? "1h a day: slow, steady, no burnouts."
        : `${hours}h a day: ${burnouts === 0 ? "no burnouts" : burnouts === 1 ? "1 burnout" : `${burnouts} burnouts`}, and you end ${ahead ? "ahead of" : "behind"} 1h a day.`,
  },
  "pt-br": {
    slider: "Horas de estudo por dia",
    learned: "o que fica",
    years: "anos",
    steady: "1h por dia",
    burnout: "burnout",
    hint: "Arraste as horas.",
    summary: (hours: number, burnouts: number, ahead: boolean | null) =>
      ahead === null
        ? "1h por dia: devagar, constante, sem burnout."
        : `${hours}h por dia: ${burnouts === 0 ? "nenhum burnout" : burnouts === 1 ? "1 burnout" : `${burnouts} burnouts`}, e você termina ${ahead ? "à frente de" : "atrás de"} 1h por dia.`,
  },
} as const;

export function LearningCurve({ lang = "en" }: { lang?: keyof typeof COPY }) {
  const copy = COPY[lang];
  const [hours, setHours] = useState(5);
  const run = useMemo(() => simulate(hours), [hours]);
  const path = useMemo(() => line(run), [run]);
  const isSteady = hours === STEADY_HOURS;
  const capX = sliderX(hours);
  const end = run.points[MONTHS];
  const steadyEnd = STEADY.points[MONTHS];

  return (
    <div>
      <div className="relative mx-auto max-w-[360px]">
        <input
          type="range"
          aria-label={copy.slider}
          min={MIN_HOURS}
          max={MAX_HOURS}
          step={1}
          value={hours}
          onChange={(event) => setHours(Number(event.target.value))}
          className="peer absolute z-10 cursor-grab touch-none opacity-0 active:cursor-grabbing"
          style={{
            left: `${((LEFT + 2) / WIDTH) * 100}%`,
            width: `${((RIGHT - LEFT - 4) / WIDTH) * 100}%`,
            top: `${((SLIDER_Y - 16) / HEIGHT) * 100}%`,
            height: `${(32 / HEIGHT) * 100}%`,
          }}
        />
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          aria-hidden
          className="block h-auto w-full peer-focus-visible:[&_.fader-focus]:opacity-100"
        >
          <Ink paths={AXES} />
          <Ink paths={YEAR_TICKS} width={1.1} />

          <g className="fill-muted font-mono text-[10px]">
            <text x={LEFT + 6} y={TOP - 2}>{copy.learned}</text>
            <g textAnchor="middle">
              {[0, 5, 10].map((year) => (
                <text key={year} x={x(year * 12)} y={BOTTOM + 17}>
                  {year}
                </text>
              ))}
            </g>
            <text x={(x(60) + x(120)) / 2} y={BOTTOM + 17} textAnchor="middle">
              {copy.years}
            </text>
          </g>

          {/* The steady hour, faint and dashed, to measure against */}
          {!isSteady ? (
            <g className="text-muted">
              <path
                d={STEADY_LINE}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.2}
                strokeLinecap="round"
                strokeDasharray="2 4"
              />
              <text
                x={steadyEnd[0] - 2}
                y={steadyEnd[1] + (end[1] < steadyEnd[1] ? 20 : -8)}
                textAnchor="end"
                className="fill-muted font-mono text-[10px]"
              >
                {copy.steady}
              </text>
            </g>
          ) : null}

          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={end[0] - 2}
            y={end[1] + (end[1] < steadyEnd[1] || isSteady ? -7 : 14)}
            textAnchor="end"
            className="fill-foreground font-mono text-[10px]"
          >
            {hours}h
          </text>

          {run.burnouts.map((month, i) => {
            const [bx, by] = run.points[month];
            // Label one burnout in the middle, where the line leaves room for it
            const labelled = i === Math.floor((run.burnouts.length - 1) / 2);

            return (
              <g key={month}>
                <Ink paths={[penCircle(bx, by, 4, 4, 60 + i)]} width={1.2} />
                {labelled ? (
                  <text
                    x={bx}
                    y={by - 12}
                    textAnchor="middle"
                    className="fill-muted font-mono text-[10px]"
                  >
                    {copy.burnout}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* The fader */}
          <Ink paths={[TRACK]} />
          <Ink paths={HOUR_TICKS} width={1.1} />
          <g className="fill-muted font-mono text-[10px]" textAnchor="middle">
            {Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => (
              <text key={i} x={sliderX(MIN_HOURS + i)} y={SLIDER_Y + 22}>
                {MIN_HOURS + i}h
              </text>
            ))}
          </g>
          <g>
            <rect x={capX - 8} y={SLIDER_Y - 9} width={16} height={18} fill="hsl(var(--background))" />
            <Ink paths={penBox(capX - 8, SLIDER_Y - 9, 16, 18, 70 + hours)} />
            <Ink paths={[penLine(capX, SLIDER_Y - 4, capX, SLIDER_Y + 4, 80 + hours)]} width={1.2} />
          </g>
          <circle
            className="fader-focus opacity-0"
            cx={capX}
            cy={SLIDER_Y}
            r={16}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        </svg>
      </div>
      {/* Centred under the chart, which is narrower than the frame */}
      <div className="mx-auto mt-4 max-w-[360px] text-pretty text-center font-mono text-sm text-muted">
        <p aria-live="polite">
          {copy.summary(hours, run.burnouts.length, isSteady ? null : run.total >= STEADY.total)}
        </p>
        <p className="mt-1 opacity-70">{copy.hint}</p>
      </div>
    </div>
  );
}
