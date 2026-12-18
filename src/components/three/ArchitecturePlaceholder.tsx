import { cn } from "@/lib/utils";

const CENTER_X = 260;

const layers = Array.from({ length: 5 }, (_, index) => ({
  index,
  y: 130 + index * 70,
  halfWidth: 150 + index * 8,
  halfHeight: 34 + index * 2,
}));

export type ArchitecturePlaceholderProps = {
  className?: string;
};

export function ArchitecturePlaceholder({
  className,
}: ArchitecturePlaceholderProps) {
  return (
    <div className={cn("architecture-stage", className)} aria-hidden="true">
      <div className="label-mono flex items-start justify-between gap-6">
        <div>
          <span className="block text-[color:var(--accent-strong)]">
            01 / Engineering
          </span>
          <span className="mt-1 block text-stone">Transformer stack</span>
        </div>
        <div className="text-right text-stone">
          <span className="block">Systems thinking</span>
          <span className="block">Intelligent software</span>
        </div>
      </div>

      <svg
        viewBox="0 0 520 520"
        role="presentation"
        focusable="false"
        className="my-[clamp(1.25rem,3vw,2rem)] block w-full"
      >
        <g className="stroke-stone" strokeWidth="1" opacity="0.24">
          <line x1="44" y1="130" x2="44" y2="410" />
          <line x1="38" y1="130" x2="50" y2="130" />
          <line x1="38" y1="410" x2="50" y2="410" />
          <line x1="110" y1="72" x2="410" y2="72" />
          <line x1="110" y1="66" x2="110" y2="78" />
          <line x1="410" y1="66" x2="410" y2="78" />
          <line x1="260" y1="66" x2="260" y2="78" />
        </g>

        {layers.slice(0, -1).map((layer, index) => {
          const next = layers[index + 1];

          return (
            <g
              key={layer.y}
              className="stroke-stone"
              strokeWidth="1"
              opacity="0.22"
            >
              <line
                x1={CENTER_X - layer.halfWidth}
                y1={layer.y}
                x2={CENTER_X - next.halfWidth}
                y2={next.y}
              />
              <line
                x1={CENTER_X + layer.halfWidth}
                y1={layer.y}
                x2={CENTER_X + next.halfWidth}
                y2={next.y}
              />
            </g>
          );
        })}

        {layers.map((layer) => {
          const { halfWidth: width, halfHeight: height, y, index } = layer;
          const innerWidth = width * 0.74;
          const innerHeight = height * 0.74;
          const tickSpan = width * 0.7;
          const ticks = Array.from(
            { length: 9 },
            (_, tick) => CENTER_X - tickSpan + (tickSpan * 2 * tick) / 8,
          );

          return (
            <g
              key={y}
              className="stroke-stone"
              strokeWidth="1"
              strokeLinecap="square"
            >
              <polygon
                points={`${CENTER_X},${y - height} ${CENTER_X + width},${y} ${CENTER_X},${y + height} ${CENTER_X - width},${y}`}
                className="fill-ink"
                fillOpacity="0.62"
                strokeOpacity={0.42 + index * 0.05}
              />
              <polygon
                points={`${CENTER_X},${y - innerHeight} ${CENTER_X + innerWidth},${y} ${CENTER_X},${y + innerHeight} ${CENTER_X - innerWidth},${y}`}
                fill="none"
                strokeOpacity="0.2"
              />
              <line
                x1={CENTER_X - innerWidth}
                y1={y}
                x2={CENTER_X + innerWidth}
                y2={y}
                strokeOpacity="0.24"
              />
              <g strokeOpacity="0.36">
                {ticks.map((x, tick) => (
                  <line
                    key={tick}
                    x1={x}
                    y1={y - 3}
                    x2={x}
                    y2={y + 3}
                  />
                ))}
              </g>
              <g strokeOpacity="0.2">
                {ticks.map((x, tick) => (
                  <line
                    key={tick}
                    x1={x}
                    y1={y}
                    x2={x}
                    y2={y - 12 - index * 1.5}
                  />
                ))}
              </g>

              {index === 2 ? (
                <g strokeWidth="1.2">
                  <polygon
                    points={`${CENTER_X},${y - 22} ${CENTER_X + 22},${y} ${CENTER_X},${y + 22} ${CENTER_X - 22},${y}`}
                    className="fill-carbon stroke-oxide"
                    strokeOpacity="0.9"
                  />
                  <polygon
                    points={`${CENTER_X},${y - 6} ${CENTER_X + 6},${y} ${CENTER_X},${y + 6} ${CENTER_X - 6},${y}`}
                    className="fill-oxide"
                  />
                  <line
                    x1={CENTER_X + 22}
                    y1={y}
                    x2={CENTER_X + width * 0.62}
                    y2={y}
                    className="stroke-oxide"
                    strokeDasharray="2 5"
                    strokeOpacity="0.55"
                  />
                </g>
              ) : null}
            </g>
          );
        })}

        <g className="stroke-stone" strokeWidth="1" opacity="0.55">
          <line x1={CENTER_X} y1="86" x2={CENTER_X} y2="452" />
          <polygon
            points="260,76 268,84 260,92 252,84"
            className="fill-carbon"
          />
          <polygon
            points="260,448 268,456 260,464 252,456"
            className="fill-carbon"
          />
        </g>
      </svg>

      <div className="label-mono flex items-baseline justify-between gap-6 border-t border-[color:var(--line)] pt-3 text-stone">
        <span>Layer stack / 05</span>
        <span>Core / signal path</span>
      </div>
    </div>
  );
}
