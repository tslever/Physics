"use client";

import { useState } from "react";

const colors = ["Red", "Yellow", "Green", "Blue"] as const;

type DirectionColor = (typeof colors)[number];

type Card = {
  color: DirectionColor | "Black";
  value: string;
};

type ForceVector = {
  color: DirectionColor;
  magnitude: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

const backgroundColors: Record<string, string> = {
  Red: "#D50000",
  Yellow: "#EAB308",
  Green: "#009E49",
  Blue: "#0055DD",
  Black: "#171717",
};

// Unit vectors associated with each color.
const directions: Record<DirectionColor, [number, number]> = {
  Red: [1, 0],
  Yellow: [0, 1],
  Green: [-1, 0],
  Blue: [0, -1],
};

const deck: Card[] = [];

// Construct a traditional 108-card UNO! deck.
for (const color of colors) {
  // One zero card per color.
  deck.push({ color, value: "0" });

  // Two of each numbered card from 1 through 9 per color.
  for (let number = 1; number <= 9; number++) {
    deck.push({ color, value: number.toString() });
    deck.push({ color, value: number.toString() });
  }

  // Two of each action card per color.
  for (const value of ["Skip", "Reverse", "+2"]) {
    deck.push({ color, value });
    deck.push({ color, value });
  }
}

// Four Wild cards and four Wild Draw Four cards.
for (let i = 0; i < 4; i++) {
  deck.push({ color: "Black", value: "Wild" });
  deck.push({ color: "Black", value: "Wild +4" });
}

export default function Home() {
  const [card, setCard] = useState<Card | null>(null);

  const [cardPlaced, setCardPlaced] = useState(false);

  const [vectors, setVectors] = useState<ForceVector[]>([]);

  // Determine whether the displayed card can be placed.
  const canPlaceCard =
    card !== null &&
    card.color !== "Black" &&
    /^[0-9]$/.test(card.value) &&
    !cardPlaced;

  // Randomly select an UNO! card.
  function displayUnoCard() {
    const randomIndex = Math.floor(Math.random() * deck.length);

    setCard(deck[randomIndex]);
    setCardPlaced(false);
  }

  // Place a force vector on the graph.
  function placeCard() {
    if (
      !card ||
      cardPlaced ||
      card.color === "Black" ||
      !/^[0-9]$/.test(card.value)
    ) {
      return;
    }

    const color = card.color;
    const magnitude = Number(card.value);

    const [dx, dy] = directions[color];

    setVectors((previousVectors) => {
      // Initially assume the vector starts at the origin.
      let x1 = 0;
      let y1 = 0;

      // Find the most recently placed vector of the same color.
      for (let i = previousVectors.length - 1; i >= 0; i--) {
        if (previousVectors[i].color === color) {
          x1 = previousVectors[i].x2;
          y1 = previousVectors[i].y2;
          break;
        }
      }

      // Calculate the coordinates of the vector's tip.
      const x2 = x1 + magnitude * dx;
      const y2 = y1 + magnitude * dy;

      const newVector: ForceVector = {
        color,
        magnitude,
        x1,
        y1,
        x2,
        y2,
      };

      return [...previousVectors, newVector];
    });

    setCardPlaced(true);
  }

// Calculate the horizontal and vertical net forces.
const netForceX = vectors.reduce(
  (total, vector) => total + (vector.x2 - vector.x1),
  0
);

const netForceY = vectors.reduce(
  (total, vector) => total + (vector.y2 - vector.y1),
  0
);

  // Graph dimensions.
  const graphWidth = 600;
  const graphHeight = 600;

  const originX = graphWidth / 2;
  const originY = graphHeight / 2;

  const halfPlotSize = 235;

  // Determine the largest absolute coordinate.
  const maximumCoordinate = vectors.reduce(
    (maximum, vector) =>
      Math.max(
        maximum,
        Math.abs(vector.x1),
        Math.abs(vector.y1),
        Math.abs(vector.x2),
        Math.abs(vector.y2)
      ),
    0
  );

  // Automatically determine the graph's scale.
  const tickInterval = Math.max(
    2,
    Math.ceil((maximumCoordinate + 1) / 5)
  );

  const axisMaximum = 5 * tickInterval;

  const scale = halfPlotSize / axisMaximum;

  // Convert physical coordinates to SVG coordinates.
  function graphX(x: number) {
    return originX + x * scale;
  }

  function graphY(y: number) {
    return originY - y * scale;
  }

  // Generate tick values from the negative to positive axis limit.
  const tickValues = Array.from(
    { length: 11 },
    (_, i) => (i - 5) * tickInterval
  );

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-100 p-8 font-sans">

      <div className="grid w-full max-w-7xl grid-cols-1 gap-8 lg:grid-cols-2">

        {/* Left section: UNO! card display */}
        <section className="flex flex-col items-center justify-start gap-8 rounded-xl bg-white p-8 shadow">

          <h1 className="text-4xl font-bold text-black">
            Random UNO! Card
          </h1>

          {/* Buttons */}
          <div className="flex flex-wrap justify-center gap-4">

            <button
              onClick={displayUnoCard}
              className="rounded-lg border-2 border-black bg-zinc-800 px-6 py-3 text-xl font-semibold text-white transition-colors hover:bg-zinc-600 active:bg-zinc-500"
            >
              Display UNO! Card
            </button>

            <button
              onClick={placeCard}
              disabled={!canPlaceCard}
              className="rounded-lg border-2 border-black bg-zinc-800 px-6 py-3 text-xl font-semibold text-white transition-colors enabled:hover:bg-zinc-600 enabled:active:bg-zinc-500 disabled:cursor-not-allowed disabled:border-zinc-400 disabled:bg-zinc-400"
            >
              Place
            </button>

          </div>

          {/* UNO! card */}
          {card && (
            <div
              className="relative flex h-72 w-48 items-center justify-center overflow-hidden rounded-2xl border-8 border-white text-white shadow-xl"
              style={{
                backgroundColor: backgroundColors[card.color],
              }}
            >
              {/* Upper-left value */}
              <span className="absolute left-3 top-3 text-xl font-bold">
                {card.value}
              </span>

              {/* Central white oval */}
              <div className="absolute h-52 w-28 rotate-[35deg] rounded-[50%] bg-white" />

              {/* Central value */}
              <span
                className={`relative z-10 font-extrabold ${
                  card.value.length > 2
                    ? "text-3xl"
                    : "text-7xl"
                }`}
                style={{
                  color: backgroundColors[card.color],
                }}
              >
                {card.value}
              </span>

              {/* Lower-right value */}
              <span className="absolute bottom-3 right-3 rotate-180 text-xl font-bold">
                {card.value}
              </span>
            </div>
          )}

          {/* Description of displayed card */}
          {card && (
            <p className="text-xl font-semibold text-black">
              {card.color === "Black"
                ? card.value
                : `${card.color} ${card.value}`}
            </p>
          )}

        </section>

        {/* Right section: Force-vector graph */}
        <section className="flex flex-col items-center justify-start gap-4 rounded-xl bg-white p-8 shadow">

          <h1 className="text-4xl font-bold text-black">
            Force Vectors
          </h1>

          <svg
            viewBox={`0 0 ${graphWidth} ${graphHeight}`}
            className="w-full"
            role="img"
            aria-label="Graph of force vectors"
          >

            {/* Grid lines */}
            {tickValues.map((value) => (
              <g key={`grid-${value}`}>

                {/* Vertical grid line */}
                <line
                  x1={graphX(value)}
                  y1={graphY(-axisMaximum)}
                  x2={graphX(value)}
                  y2={graphY(axisMaximum)}
                  stroke="#D4D4D4"
                  strokeWidth="1"
                />

                {/* Horizontal grid line */}
                <line
                  x1={graphX(-axisMaximum)}
                  y1={graphY(value)}
                  x2={graphX(axisMaximum)}
                  y2={graphY(value)}
                  stroke="#D4D4D4"
                  strokeWidth="1"
                />

              </g>
            ))}

            {/* Horizontal axis */}
            <line
              x1={graphX(-axisMaximum)}
              y1={originY}
              x2={graphX(axisMaximum)}
              y2={originY}
              stroke="black"
              strokeWidth="2"
            />

            {/* Vertical axis */}
            <line
              x1={originX}
              y1={graphY(-axisMaximum)}
              x2={originX}
              y2={graphY(axisMaximum)}
              stroke="black"
              strokeWidth="2"
            />

            {/* Tick marks and numerical labels */}
            {tickValues.map((value) => (
              <g key={`tick-${value}`}>

                {/* Horizontal axis tick mark */}
                <line
                  x1={graphX(value)}
                  y1={originY - 5}
                  x2={graphX(value)}
                  y2={originY + 5}
                  stroke="black"
                  strokeWidth="1"
                />

                {/* Horizontal axis tick label */}
                {value !== 0 && (
                  <text
                    x={graphX(value)}
                    y={originY + 22}
                    textAnchor="middle"
                    fontSize="14"
                    fill="black"
                  >
                    {value}
                  </text>
                )}

                {/* Vertical axis tick mark */}
                <line
                  x1={originX - 5}
                  y1={graphY(value)}
                  x2={originX + 5}
                  y2={graphY(value)}
                  stroke="black"
                  strokeWidth="1"
                />

                {/* Vertical axis tick label */}
                {value !== 0 && (
                  <text
                    x={originX - 12}
                    y={graphY(value)}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fontSize="14"
                    fill="black"
                  >
                    {value}
                  </text>
                )}

              </g>
            ))}

            {/* Origin */}
            <circle
              cx={originX}
              cy={originY}
              r="3"
              fill="black"
            />

            <text
              x={originX - 10}
              y={originY + 18}
              textAnchor="end"
              fontSize="14"
              fill="black"
            >
              0
            </text>

            {/* Horizontal axis label */}
            <text
              x={originX}
              y={graphHeight - 20}
              textAnchor="middle"
              fontSize="20"
              fontWeight="bold"
              fill="black"
            >
              Force (N)
            </text>

            {/* Vertical axis label */}
            <text
              transform={`translate(25 ${originY}) rotate(-90)`}
              textAnchor="middle"
              fontSize="20"
              fontWeight="bold"
              fill="black"
            >
              Force (N)
            </text>

            {/* Draw force vectors */}
            {vectors.map((vector, index) => {
              const startX = graphX(vector.x1);
              const startY = graphY(vector.y1);

              const endX = graphX(vector.x2);
              const endY = graphY(vector.y2);

              const color = backgroundColors[vector.color];

              // Calculate the vector's length in SVG coordinates.
              const dx = endX - startX;
              const dy = endY - startY;

              const length = Math.hypot(dx, dy);

              // Represent zero-magnitude vectors with circles.
              if (length === 0) {
                return (
                  <circle
                    key={index}
                    cx={startX}
                    cy={startY}
                    r="5"
                    stroke={color}
                    strokeWidth="3"
                    fill="none"
                  >
                    <title>{`${vector.color}: 0 N`}</title>
                  </circle>
                );
              }

              // Calculate a unit vector in SVG coordinates.
              const ux = dx / length;
              const uy = dy / length;

              // Determine the dimensions of the arrowhead.
              const arrowLength = Math.min(12, length * 0.5);
              const arrowWidth = arrowLength * 0.5;

              // Calculate the base of the arrowhead.
              const baseX = endX - arrowLength * ux;
              const baseY = endY - arrowLength * uy;

              // Calculate the two remaining arrowhead vertices.
              const leftX = baseX - arrowWidth * uy;
              const leftY = baseY + arrowWidth * ux;

              const rightX = baseX + arrowWidth * uy;
              const rightY = baseY - arrowWidth * ux;

              return (
                <g key={index}>

                  <title>
                    {`${vector.color}: ${vector.magnitude} N`}
                  </title>

                  {/* Shaft of the vector */}
                  <line
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke={color}
                    strokeWidth="4"
                  />

                  {/* Arrowhead */}
                  <polygon
                    points={`
                      ${endX},${endY}
                      ${leftX},${leftY}
                      ${rightX},${rightY}
                    `}
                    fill={color}
                  />

                </g>
              );
            })}

          </svg>

          <div className="flex flex-col items-center gap-2 text-xl font-semibold text-black">
            <p>Horizontal Net Force: {netForceX} N</p>
            <p>Vertical Net Force: {netForceY} N</p>
          </div>

        </section>

      </div>

    </div>
  );
}