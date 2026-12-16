/** Tracks hands and shoulders with MediaPipe and names each finished sign, as the app does. */
import { FilesetResolver, HandLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";

import { GestureSegmenter, WordClassifier, wordFeatures, type Frame, type Shoulders } from "./words";

const MIN_CONFIDENCE = 0.5;
const POSE_EVERY = 3;

export type Seen = {
  /** 0..1 in the camera's own orientation, 21 points per visible hand. */
  hands: { x: number; y: number }[][];
  capturing: boolean;
  result: { word: string; confidence: number; accepted: boolean } | null;
};

export class Recognizer {
  private segmenter = new GestureSegmenter();
  private withHand = 0;
  private stamp = 0;
  private w = 0;
  private h = 0;

  private constructor(
    private hand: HandLandmarker,
    private pose: PoseLandmarker,
    private classifier: WordClassifier,
  ) {}

  static async load() {
    const shared = "../shared/mediapipe";
    const files = await FilesetResolver.forVisionTasks(shared);
    const options = (model: string) => ({
      baseOptions: { modelAssetPath: model, delegate: "CPU" as const },
      runningMode: "VIDEO" as const,
    });
    const [text, hand, pose] = await Promise.all([
      fetch("./word_classifier.txt").then((r) => r.text()),
      HandLandmarker.createFromOptions(files, { ...options("./hand_landmarker.task"), numHands: 2 }),
      PoseLandmarker.createFromOptions(files, {
        ...options(`${shared}/pose_landmarker_lite.task`),
        numPoses: 1,
      }),
    ]);
    return new Recognizer(hand, pose, WordClassifier.parse(text));
  }

  /** Forget the sign in progress, when the camera or source changes. */
  reset() {
    this.segmenter = new GestureSegmenter();
    this.withHand = 0;
  }

  look(source: HTMLCanvasElement | HTMLVideoElement, w: number, h: number, now: number): Seen {
    this.stamp = Math.max(Math.round(now), this.stamp + 1); // MediaPipe needs rising timestamps
    this.w = w;
    this.h = h;
    const found = this.hand.detectForVideo(source, this.stamp);
    const frame: Frame = [null, null];
    found.landmarks.forEach((points, i) => {
      const flat = new Float64Array(points.length * 2);
      points.forEach((p, j) => {
        flat[2 * j] = p.x * w;
        flat[2 * j + 1] = p.y * h;
      });
      frame[found.handedness[i]?.[0]?.categoryName === "Left" ? 1 : 0] = flat;
    });
    const shoulders =
      found.landmarks.length && this.withHand++ % POSE_EVERY === 0 ? this.shoulders(source) : null;
    const gesture = this.segmenter.push(frame, shoulders, this.stamp);
    return {
      hands: found.landmarks,
      capturing: this.segmenter.capturing,
      result: gesture ? this.name(gesture) : null,
    };
  }

  /** Names whatever is being signed, for a clip that ended with the hands still up. */
  finish() {
    const gesture = this.segmenter.finish();
    return gesture ? this.name(gesture) : null;
  }

  private shoulders(source: HTMLCanvasElement | HTMLVideoElement): Shoulders | null {
    const p = this.pose.detectForVideo(source, this.stamp).landmarks[0];
    if (!p) return null;
    const [l, r] = [p[11], p[12]];
    return {
      lx: l.x * this.w,
      ly: l.y * this.h,
      lv: l.visibility ?? 0,
      rx: r.x * this.w,
      ry: r.y * this.h,
      rv: r.visibility ?? 0,
    };
  }

  private name(gesture: Parameters<typeof wordFeatures>[0]) {
    const features = wordFeatures(gesture, this.w, this.h);
    if (!features) return null;
    const { word, confidence } = this.classifier.classify(features);
    return { word, confidence, accepted: confidence >= MIN_CONFIDENCE };
  }
}
