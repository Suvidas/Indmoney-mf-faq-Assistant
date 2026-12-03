// The official six-level riskometer, pointing at the fund's level.
const LEVELS = ["low", "low to moderate", "moderate", "moderately high", "high", "very high"];
const COLOURS = ["#0c9f4b", "#7fd820", "#f5e22c", "#c08a1c", "#ff8a00", "#f3221d"];

const point = (angle, radius) => {
  const radians = (angle * Math.PI) / 180;
  return `${(100 - radius * Math.cos(radians)).toFixed(2)} ${(100 - radius * Math.sin(radians)).toFixed(2)}`;
};

export default function Riskometer({ level }) {
  const needle = LEVELS.indexOf(level) * 30 + 15;
  return (
    <figure className="riskometer">
      <svg viewBox="0 0 200 106" aria-hidden="true">
        {COLOURS.map((colour, i) => (
          <path key={colour} fill={colour} d={`M${point(i * 30, 96)} A96 96 0 0 1 ${point((i + 1) * 30, 96)} L${point((i + 1) * 30, 56)} A56 56 0 0 0 ${point(i * 30, 56)} Z`} />
        ))}
        <path d={`M100 100 L${point(needle, 78)}`} stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="100" cy="100" r="6" fill="#fff" />
      </svg>
      <figcaption>The risk of the scheme is {level}</figcaption>
    </figure>
  );
}
