import { useEffect, useRef, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

export interface DetectedObject {
  class: string;
  score: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
}

interface UseObjectDetectionOptions {
  enabled?: boolean;
  minScore?: number;
}

export const useObjectDetection = (options: UseObjectDetectionOptions = {}) => {
  const { enabled = true, minScore = 0.5 } = options;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const animationIdRef = useRef<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detections, setDetections] = useState<DetectedObject[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [fps, setFps] = useState(0);
  const fpsRef = useRef({ lastTime: Date.now(), frameCount: 0 });

  // Initialize webcam
  const initializeWebcam = useCallback(async () => {
    try {
      if (!videoRef.current) return;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
      });

      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play();
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to access webcam';
      setError(message);
      console.error('Webcam error:', err);
    }
  }, []);

  // Load model
  const loadModel = useCallback(async () => {
    try {
      setIsLoading(true);
      await tf.ready();
      const model = await cocoSsd.load();
      modelRef.current = model;
      setIsLoading(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load model';
      setError(message);
      console.error('Model loading error:', err);
      setIsLoading(false);
    }
  }, []);

  // Detect objects
  const detectObjects = useCallback(async () => {
    if (!videoRef.current || !modelRef.current || !enabled) return;

    try {
      setIsDetecting(true);
      const predictions = await (modelRef.current as any).detect(videoRef.current);

      // Filter by minimum score
      const filtered = predictions
        .filter((pred: any) => pred.score >= minScore)
        .map((pred: any) => ({
          class: pred.class,
          score: pred.score,
          bbox: pred.bbox as [number, number, number, number],
        }));

      setDetections(filtered);

      // Calculate FPS
      const now = Date.now();
      fpsRef.current.frameCount++;
      const elapsed = now - fpsRef.current.lastTime;
      if (elapsed >= 1000) {
        setFps(Math.round((fpsRef.current.frameCount * 1000) / elapsed));
        fpsRef.current.frameCount = 0;
        fpsRef.current.lastTime = now;
      }

      setIsDetecting(false);
    } catch (err) {
      console.error('Detection error:', err);
      setIsDetecting(false);
    }
  }, [enabled, minScore]);

  // Detection loop
  useEffect(() => {
    if (!enabled || !modelRef.current || !videoRef.current) return;

    const loop = async () => {
      await detectObjects();
      animationIdRef.current = requestAnimationFrame(loop);
    };

    animationIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [enabled, detectObjects]);

  // Initialize on mount
  useEffect(() => {
    initializeWebcam();
    loadModel();

    return () => {
      // Cleanup
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((track) => track.stop());
      }
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [initializeWebcam, loadModel]);

  return {
    videoRef,
    canvasRef,
    detections,
    isLoading,
    error,
    isDetecting,
    fps,
  };
};
