"use client";

import { FormEvent, useMemo, useState } from "react";

type Point = {
  x: number;
  y: number;
};

// Generate a normally distributed random value with
// mean = 0 and standard deviation = 1 using the
// Box-Muller transform.
function randomNormal(): number {
  let u1 = 0;
  let u2 = 0;

  // Math.random() can theoretically return 0.
  // Avoid log(0).
  while (u1 === 0) {
    u1 = Math.random();
  }

  while (u2 === 0) {
    u2 = Math.random();
  }

  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export default function Home() {
  const [numberOfPoints, setNumberOfPoints] = useState("3");
  const [points, setPoints] = useState<Point[]>([]);

  function graphPoints(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const n = Number.parseInt(numberOfPoints, 10);

    if (!Number.isFinite(n) || n < 1) {
      return;
    }

    const newPoints: Point[] = [];

    for (let i = 0; i < n; i++) {
      const errorX = randomNormal();
      const errorY = randomNormal();

      const x = 0 + errorX;
      const y = 0 + errorY;

      newPoints.push({ x, y });
    }

    setPoints(newPoints);
  }

  const statistics = useMemo(() => {
    if (points.length === 0) {
      return {
        averageX: 0,
        averageY: 0,
        length: 0,
      };
    }

    const averageX =
      points.reduce((sum, point) => sum + point.x, 0) / points.length;

    const averageY =
      points.reduce((sum, point) => sum + point.y, 0) / points.length;

    const length = Math.sqrt(
      averageX * averageX + averageY * averageY
    );

    return {
      averageX,
      averageY,
      length,
    };
  }, [points]);

  /*
   * Graph dimensions.
   *
   * The SVG itself is 600 x 600 pixels, but the mathematical
   * coordinates run from -3 to +3 by default. The range grows
   * automatically if a generated point falls outside that region.
   */
  const width = 600;
  const height = 600;
  const padding = 50;

  const graphLimit = useMemo(() => {
    let largestMagnitude = 3;

    for (const point of points) {
      largestMagnitude = Math.max(
        largestMagnitude,
        Math.abs(point.x),
        Math.abs(point.y)
      );
    }

    largestMagnitude = Math.max(
      largestMagnitude,
      Math.abs(statistics.averageX),
      Math.abs(statistics.averageY)
    );

    return Math.ceil(largestMagnitude);
  }, [points, statistics.averageX, statistics.averageY]);

  function xToPixel(x: number): number {
    const graphWidth = width - 2 * padding;

    return (
      padding +
      ((x + graphLimit) / (2 * graphLimit)) * graphWidth
    );
  }

  function yToPixel(y: number): number {
    const graphHeight = height - 2 * padding;

    // SVG y coordinates increase downward, so invert y.
    return (
      height -
      padding -
      ((y + graphLimit) / (2 * graphLimit)) * graphHeight
    );
  }

  const originX = xToPixel(0);
  const originY = yToPixel(0);

  const averagePixelX = xToPixel(statistics.averageX);
  const averagePixelY = yToPixel(statistics.averageY);

  const labelX = (originX + averagePixelX) / 2;
  const labelY = (originY + averagePixelY) / 2 - 10;

  return (
    <main
      style={{
        maxWidth: "800px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Measurements of (0, 0) with Random Errors in x and y Coordinates</h1>

      <form
        onSubmit={graphPoints}
        style={{
          display: "flex",
          gap: "10px",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <label htmlFor="numberOfPoints">
          Number of points:
        </label>

        <input
          id="numberOfPoints"
          type="number"
          min="1"
          step="1"
          value={numberOfPoints}
          onChange={(event) =>
            setNumberOfPoints(event.target.value)
          }
          style={{
            width: "100px",
            padding: "6px",
            border: "1px solid #666",
            backgroundColor: "#f2f2f2"
          }}
        />

        <button
          type="submit"
          style={{
            padding: "7px 14px",
            cursor: "pointer",
            border: "1px solid #666",
            backgroundColor: "#e0e0e0"
          }}
        >
          Graph Points
        </button>
      </form>

      <svg
        width="100%"
        viewBox={`0 0 ${width} ${height}`}
        style={{
          border: "1px solid black",
          background: "white",
          maxWidth: `${width}px`,
        }}
        aria-label="Graph of y versus x"
      >
        {/* x-axis */}
        <line
          x1={padding}
          y1={originY}
          x2={width - padding}
          y2={originY}
          stroke="gray"
          strokeWidth="1"
        />

        {/* y-axis */}
        <line
          x1={originX}
          y1={padding}
          x2={originX}
          y2={height - padding}
          stroke="gray"
          strokeWidth="1"
        />

        {/* Axis labels */}
        <text
          x={width - padding + 15}
          y={originY + 5}
          fontSize="16"
        >
          x
        </text>

        <text
          x={originX + 7}
          y={padding - 12}
          fontSize="16"
        >
          y
        </text>

        {/* Tick marks and numbers */}
        {Array.from(
          { length: 2 * graphLimit + 1 },
          (_, index) => index - graphLimit
        ).map((value) => {
          const x = xToPixel(value);
          const y = yToPixel(value);

          return (
            <g key={value}>
              {/* x tick */}
              <line
                x1={x}
                y1={originY - 4}
                x2={x}
                y2={originY + 4}
                stroke="black"
              />

              {value !== 0 && (
                <text
                  x={x}
                  y={originY + 20}
                  textAnchor="middle"
                  fontSize="12"
                >
                  {value}
                </text>
              )}

              {/* y tick */}
              <line
                x1={originX - 4}
                y1={y}
                x2={originX + 4}
                y2={y}
                stroke="black"
              />

              {value !== 0 && (
                <text
                  x={originX - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                >
                  {value}
                </text>
              )}
            </g>
          );
        })}

        {/* Blue randomly generated points */}
        {points.map((point, index) => (
          <circle
            key={index}
            cx={xToPixel(point.x)}
            cy={yToPixel(point.y)}
            r="5"
            fill="blue"
          />
        ))}

        {points.length > 0 && (
          <>
            {/*
              Line from (0, 0) to
              (average x, average y).
            */}
            <line
              x1={originX}
              y1={originY}
              x2={averagePixelX}
              y2={averagePixelY}
              stroke="black"
              strokeWidth="3"
            />

            {/* Endpoint at (0, 0) */}
            <circle
              cx={originX}
              cy={originY}
              r="6"
              fill="black"
            />

            {/* Endpoint at (average x, average y) */}
            <circle
              cx={averagePixelX}
              cy={averagePixelY}
              r="6"
              fill="black"
            />

            {/* Length label */}
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              fontSize="15"
              fontWeight="bold"
              fill="black"
              stroke="white"
              strokeWidth="4"
              paintOrder="stroke"
            >
              length = {statistics.length.toFixed(4)}
            </text>
          </>
        )}
      </svg>

      {points.length > 0 && (
        <div style={{ marginTop: "15px" }}>
          <div>
            Number of points: {points.length}
          </div>

          <div>
            Average point: (
            {statistics.averageX.toFixed(4)},{" "}
            {statistics.averageY.toFixed(4)})
          </div>

          <div>
            Length: {statistics.length.toFixed(4)}
          </div>
        </div>
      )}
    </main>
  );
}