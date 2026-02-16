import { DetectedObject } from '@/hooks/useObjectDetection';

interface DetectionOverlayProps {
  detections: DetectedObject[];
  videoWidth: number;
  videoHeight: number;
}

export const DetectionOverlay = ({
  detections,
  videoWidth,
  videoHeight,
}: DetectionOverlayProps) => {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox={`0 0 ${videoWidth} ${videoHeight}`}
      preserveAspectRatio="xMidYMid slice"
    >
      {detections.map((detection, index) => {
        const [x, y, width, height] = detection.bbox;
        const confidence = Math.round(detection.score * 100);

        return (
          <g key={index}>
            {/* Glowing bounding box */}
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              fill="none"
              stroke="url(#glowGradient)"
              strokeWidth="2"
              className="animate-glow-box"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(0, 217, 255, 0.6))',
              }}
            />

            {/* Corner accents */}
            <g stroke="#00d9ff" strokeWidth="3">
              {/* Top-left corner */}
              <line x1={x} y1={y} x2={x + 15} y2={y} />
              <line x1={x} y1={y} x2={x} y2={y + 15} />

              {/* Top-right corner */}
              <line x1={x + width} y1={y} x2={x + width - 15} y2={y} />
              <line x1={x + width} y1={y} x2={x + width} y2={y + 15} />

              {/* Bottom-left corner */}
              <line x1={x} y1={y + height} x2={x + 15} y2={y + height} />
              <line x1={x} y1={y + height} x2={x} y2={y + height - 15} />

              {/* Bottom-right corner */}
              <line x1={x + width} y1={y + height} x2={x + width - 15} y2={y + height} />
              <line x1={x + width} y1={y + height} x2={x + width} y2={y + height - 15} />
            </g>

            {/* Label background */}
            <rect
              x={x}
              y={Math.max(0, y - 30)}
              width={Math.max(detection.class.length * 7 + 40, 100)}
              height="28"
              fill="rgba(0, 217, 255, 0.1)"
              stroke="#00d9ff"
              strokeWidth="1"
              rx="4"
              style={{
                filter: 'drop-shadow(0 0 4px rgba(0, 217, 255, 0.4))',
              }}
            />

            {/* Label text */}
            <text
              x={x + 8}
              y={Math.max(0, y - 30) + 19}
              fill="#00d9ff"
              fontSize="13"
              fontFamily="'Space Mono', monospace"
              fontWeight="700"
              className="text-glow"
            >
              {detection.class} {confidence}%
            </text>
          </g>
        );
      })}

      {/* Define gradient for glowing effect */}
      <defs>
        <linearGradient id="glowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00d9ff" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#00f5ff" stopOpacity="1" />
          <stop offset="100%" stopColor="#00d9ff" stopOpacity="0.8" />
        </linearGradient>
      </defs>
    </svg>
  );
};
