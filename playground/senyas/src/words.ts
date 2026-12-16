/**
 * The word recogniser, ported from the Android app (recognition/*.kt). Keep the maths the
 * same as WordFeatures, WordClassifier and GestureSegmenter there: the model was trained on
 * exactly these features.
 */
const LANDMARKS = 21;
const KNUCKLE = 9;

/** One hand as x0, y0, x1, y1, … in pixels. */
export type Hand = Float64Array;
/** MediaPipe's "Right" hand in slot 0 and "Left" in slot 1. */
export type Frame = [Hand | null, Hand | null];
export type Shoulders = { lx: number; ly: number; lv: number; rx: number; ry: number; rv: number };
export type Gesture = { frames: Frame[]; shoulders: Shoulders[] };

const hasHand = (f: Frame) => f[0] !== null || f[1] !== null;

/** Cuts the camera stream into gestures, so signs can follow one another. */
export class GestureSegmenter {
  private endGap = 533;
  private still = 1300;
  private minDuration = 400;
  private maxDuration = 8000;
  private moveThreshold = 0.3;

  private frames: Frame[] = [];
  private shoulders: Shoulders[] = [];
  private anchors: Frame = [null, null];
  private start = 0;
  private lastHand = 0;
  private lastMove = 0;
  private armed = true;

  get capturing() {
    return this.frames.length > 0;
  }

  push(frame: Frame, shoulder: Shoulders | null, now: number): Gesture | null {
    const moved = this.updateAnchors(frame);
    const hand = hasHand(frame);
    if (hand) this.lastHand = now;
    if (moved) this.lastMove = now;
    if (!this.frames.length) {
      if (!hand) {
        this.armed = true;
        return null;
      }
      if (!this.armed && !moved) return null;
      this.armed = false;
      this.start = now;
      this.lastMove = now;
    }
    this.frames.push(frame);
    if (shoulder) this.shoulders.push(shoulder);
    if (now - this.lastHand >= this.endGap) {
      this.armed = true;
      return this.finish();
    }
    if (now - this.lastMove >= this.still || now - this.start >= this.maxDuration)
      return this.finish();
    return null;
  }

  finish(): Gesture | null {
    let end = this.frames.length;
    while (end > 0 && !hasHand(this.frames[end - 1])) end--;
    const gesture =
      end > 0 &&
      this.lastHand - this.start >= this.minDuration &&
      this.lastMove - this.start >= this.minDuration
        ? { frames: this.frames.slice(0, end), shoulders: this.shoulders }
        : null;
    this.frames = [];
    this.shoulders = [];
    return gesture;
  }

  private updateAnchors(frame: Frame) {
    let moved = false;
    for (const slot of [0, 1] as const) {
      const hand = frame[slot];
      const anchor = this.anchors[slot];
      if (!hand || !anchor) this.anchors[slot] = hand;
      else if (distance(hand, anchor) > this.moveThreshold) {
        this.anchors[slot] = hand;
        moved = true;
      }
    }
    return moved;
  }
}

/** Mean distance between two poses of a hand, in hand lengths. */
function distance(hand: Hand, anchor: Hand) {
  let total = 0;
  for (let i = 0; i < LANDMARKS; i++)
    total += Math.hypot(hand[2 * i] - anchor[2 * i], hand[2 * i + 1] - anchor[2 * i + 1]);
  const size = Math.hypot(hand[2 * KNUCKLE] - hand[0], hand[2 * KNUCKLE + 1] - hand[1]);
  return total / LANDMARKS / (size || 1);
}

const LENGTH = 20;
const PER_HAND = 17;
const FLAG = 16;
const KEPT = [4, 8, 12, 16, 20, 5, 17];

const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Rounds halves to even, as numpy does. */
function rint(v: number) {
  const r = Math.round(v);
  return Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

function bodyReference(shoulders: Shoulders[], width: number, height: number) {
  const usable = shoulders.filter((s) => s.lv > 0.5 && s.rv > 0.5);
  if (!shoulders.length || usable.length < Math.max(3, 0.3 * shoulders.length))
    return { x: width / 2, y: height / 2, scale: height * 0.3 };
  return {
    x: median(usable.map((s) => (s.lx + s.rx) / 2)),
    y: median(usable.map((s) => (s.ly + s.ry) / 2)),
    scale: Math.max(median(usable.map((s) => Math.hypot(s.lx - s.rx, s.ly - s.ry))), 1e-3),
  };
}

function motionScore(frames: Frame[], slot: 0 | 1, scale: number) {
  const hands = frames.map((f) => f[slot]).filter((h): h is Hand => h !== null);
  let travelled = 0;
  for (let i = 1; i < hands.length; i++)
    travelled += Math.abs(hands[i][0] - hands[i - 1][0]) + Math.abs(hands[i][1] - hands[i - 1][1]);
  return hands.length * 0.05 + travelled / scale;
}

/** The flattened features of one gesture, or null when it has no hands. */
export function wordFeatures({ frames: all, shoulders }: Gesture, width: number, height: number) {
  const first = all.findIndex(hasHand);
  if (first < 0) return null;
  let last = all.length - 1;
  while (!hasHand(all[last])) last--;
  const frames = all.slice(first, last + 1);

  const body = bodyReference(shoulders, width, height);
  const dominant = motionScore(frames, 1, body.scale) > motionScore(frames, 0, body.scale) ? 1 : 0;
  const order = [dominant, 1 - dominant] as (0 | 1)[];
  const sign = dominant === 1 ? -1 : 1;

  const rows = frames.map((frame) => {
    const row = new Float64Array(PER_HAND * 2);
    order.forEach((slot, position) => {
      const hand = frame[slot];
      if (!hand) return;
      const o = position * PER_HAND;
      const [wx, wy] = hand;
      const size = Math.hypot(hand[2 * KNUCKLE] - wx, hand[2 * KNUCKLE + 1] - wy) || 1;
      row[o] = (sign * (wx - body.x)) / body.scale;
      row[o + 1] = (wy - body.y) / body.scale;
      KEPT.forEach((p, i) => {
        row[o + 2 + 2 * i] = (sign * (hand[2 * p] - wx)) / size;
        row[o + 3 + 2 * i] = (hand[2 * p + 1] - wy) / size;
      });
      row[o + FLAG] = 1;
    });
    return row;
  });

  // Frames missing a hand borrow it from the nearest frame; the flag marks short gaps only.
  const filled = rows.map((r) => r.slice());
  for (const position of [0, 1]) {
    const o = position * PER_HAND;
    const seen = rows.flatMap((r, i) => (r[o + FLAG] > 0 ? [i] : []));
    if (!seen.length) continue;
    filled.forEach((row, t) => {
      let nearest = seen[0];
      for (const i of seen) if (Math.abs(i - t) < Math.abs(nearest - t)) nearest = i;
      row.set(rows[nearest].subarray(o, o + PER_HAND), o);
      row[o + FLAG] = Math.abs(nearest - t) <= 2 ? 1 : 0;
    });
  }

  const output = new Float64Array(LENGTH * PER_HAND * 2);
  const step = (filled.length - 1) / (LENGTH - 1);
  for (let i = 0; i < LENGTH; i++)
    output.set(filled[i === LENGTH - 1 ? filled.length - 1 : rint(i * step)], i * PER_HAND * 2);
  return output;
}

type Layer = { inputs: number; outputs: number; weights: Float64Array; bias: Float64Array };

/** The small neural network, with the weights the Android app ships. */
export class WordClassifier {
  private constructor(
    readonly labels: string[],
    private mean: Float64Array,
    private scale: Float64Array,
    private layers: Layer[],
  ) {}

  static parse(text: string) {
    const lines = text.split("\n").filter((l) => l.trim());
    const numbers = (l: string) => Float64Array.from(l.trim().split(" "), Number);
    const tagged = (i: number, tag: string) => {
      if (!lines[i].startsWith(`${tag} `)) throw new Error(`Expected '${tag}' in the word model.`);
      return lines[i].slice(tag.length + 1);
    };
    const layers: Layer[] = [];
    for (let i = 3; i < lines.length; i += 3) {
      const [inputs, outputs] = numbers(tagged(i, "layer"));
      layers.push({ inputs, outputs, weights: numbers(lines[i + 1]), bias: numbers(lines[i + 2]) });
    }
    return new WordClassifier(
      tagged(0, "labels").trim().split(" "),
      numbers(tagged(1, "mean")),
      numbers(tagged(2, "scale")),
      layers,
    );
  }

  classify(features: Float64Array) {
    let values = features.map((v, i) => (v - this.mean[i]) / this.scale[i]);
    this.layers.forEach((layer, index) => {
      const next = layer.bias.slice();
      for (let i = 0; i < layer.inputs; i++)
        for (let o = 0; o < layer.outputs; o++)
          next[o] += values[i] * layer.weights[i * layer.outputs + o];
      if (index < this.layers.length - 1) for (let i = 0; i < next.length; i++) next[i] = Math.max(0, next[i]);
      values = next;
    });
    const top = Math.max(...values);
    const exp = values.map((v) => Math.exp(v - top));
    const total = exp.reduce((a, b) => a + b, 0);
    const best = exp.indexOf(Math.max(...exp));
    return { word: this.labels[best], confidence: exp[best] / total };
  }
}
