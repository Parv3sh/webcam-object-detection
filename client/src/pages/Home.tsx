import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DetectionOverlay } from '@/components/DetectionOverlay';
import { useObjectDetection } from '@/hooks/useObjectDetection';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';

/**
 * Futuristic Tech Interface - Webcam Object Detection
 * Design: Dark charcoal background with cyan/magenta neon accents
 * Layout: Asymmetric split-screen (video left 60%, controls right 40%)
 * Key Elements: Animated scanning lines, glowing bounding boxes, pulsing indicators
 */
export default function Home() {
  const { videoRef, detections, isLoading, error, fps } = useObjectDetection({
    enabled: true,
    minScore: 0.5,
  });

  const [isRunning, setIsRunning] = useState(true);
  const [videoWidth, setVideoWidth] = useState(1280);
  const [videoHeight, setVideoHeight] = useState(720);
  const [minConfidence, setMinConfidence] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update video dimensions when metadata loads
  useEffect(() => {
    const handleMetadata = () => {
      if (videoRef.current) {
        setVideoWidth(videoRef.current.videoWidth);
        setVideoHeight(videoRef.current.videoHeight);
      }
    };

    const video = videoRef.current;
    if (video) {
      video.addEventListener('loadedmetadata', handleMetadata);
      return () => video.removeEventListener('loadedmetadata', handleMetadata);
    }
  }, [videoRef]);

  // Filter detections by confidence
  const filteredDetections = detections.filter((d) => d.score * 100 >= minConfidence);

  // Group detections by class
  const detectionsByClass = filteredDetections.reduce(
    (acc, det) => {
      if (!acc[det.class]) {
        acc[det.class] = [];
      }
      acc[det.class].push(det);
      return acc;
    },
    {} as Record<string, typeof filteredDetections>
  );

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="glass border-b border-border/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg glass flex items-center justify-center animate-pulse-glow">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-primary to-accent" />
            </div>
            <div>
              <h1 className="text-xl font-mono-display text-glow">OBJECT DETECTOR</h1>
              <p className="text-xs text-muted-foreground font-mono-body">Real-time Vision AI</p>
            </div>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2">
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span className="text-xs font-mono-body text-muted-foreground">Initializing...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
                <span className="text-xs font-mono-body text-primary">{fps} FPS</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container py-6">
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
            <p className="font-mono-body text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video feed section - 60% width on desktop */}
          <div className="lg:col-span-2">
            <Card className="glass border-primary/30 overflow-hidden relative aspect-video">
              {/* Scanning line animation */}
              {isRunning && (
                <div className="absolute inset-0 z-10 pointer-events-none">
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-b from-primary via-primary to-transparent animate-scan opacity-30" />
                </div>
              )}

              {/* Video element */}
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />

              {/* Detection overlay */}
              {isRunning && (
                <div className="absolute inset-0">
                  <DetectionOverlay
                    detections={filteredDetections}
                    videoWidth={videoWidth}
                    videoHeight={videoHeight}
                  />
                </div>
              )}

              {/* Loading overlay */}
              {isLoading && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-20">
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-lg border-2 border-primary border-t-accent animate-spin mx-auto mb-3" />
                    <p className="font-mono-body text-sm text-muted-foreground">Loading AI Model...</p>
                  </div>
                </div>
              )}
            </Card>

            {/* Controls */}
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => setIsRunning(!isRunning)}
                className="flex-1 gap-2 font-mono-body"
                variant={isRunning ? 'default' : 'outline'}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause Detection
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Resume Detection
                  </>
                )}
              </Button>
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                size="icon"
                className="font-mono-body"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Right sidebar - Controls and results - 40% width on desktop */}
          <div className="lg:col-span-1 space-y-4">
            {/* Settings panel */}
            <Card className="glass border-accent/30 p-4">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-4 h-4 text-accent" />
                <h2 className="font-mono-display text-sm text-accent">SETTINGS</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono-body text-muted-foreground mb-2 block">
                    Confidence Threshold
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={minConfidence}
                    onChange={(e) => setMinConfidence(Number(e.target.value))}
                    className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <p className="text-xs text-primary font-mono-body mt-1">{minConfidence}%</p>
                </div>
              </div>
            </Card>

            {/* Statistics panel */}
            <Card className="glass border-primary/30 p-4">
              <h2 className="font-mono-display text-sm text-primary mb-3">STATISTICS</h2>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-mono-body">Objects Detected</span>
                  <span className="font-mono-display text-primary text-lg">
                    {filteredDetections.length}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-mono-body">Frame Rate</span>
                  <span className="font-mono-display text-primary text-lg">{fps}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-mono-body">Status</span>
                  <span className="font-mono-body text-primary">
                    {isRunning ? 'Active' : 'Paused'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Detections list */}
            <Card className="glass border-accent/30 p-4 max-h-96 overflow-y-auto">
              <h2 className="font-mono-display text-sm text-accent mb-3">DETECTED OBJECTS</h2>

              {filteredDetections.length === 0 ? (
                <p className="text-xs text-muted-foreground font-mono-body">
                  Waiting for objects...
                </p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(detectionsByClass).map(([className, items]) => (
                    <div key={className} className="border-l-2 border-primary pl-3 py-1">
                      <p className="text-xs font-mono-display text-primary capitalize">
                        {className}
                      </p>
                      <div className="text-xs text-muted-foreground font-mono-body space-y-1 mt-1">
                        {items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>Confidence:</span>
                            <span className="text-accent">
                              {Math.round(item.score * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Info panel */}
            <Card className="glass border-border/50 p-4">
              <p className="text-xs text-muted-foreground font-mono-body leading-relaxed">
                Real-time object detection powered by TensorFlow.js and COCO-SSD model.
                Detects up to 90 different object classes.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
