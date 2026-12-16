/**
 * The same MediaPipe pose model the phone app ships with, run by MediaPipe's web build.
 * Photos are read on the visitor's device and never uploaded.
 */
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";

export const Delegate = { CPU: 0, GPU: 1 };
let landmarker: Promise<PoseLandmarker> | null = null;

export function loadPoseModel() {
  landmarker ??= FilesetResolver.forVisionTasks("../shared/mediapipe").then((files) =>
    PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "./pose_landmarker_lite.task", delegate: "CPU" },
      runningMode: "IMAGE",
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
    }),
  );
  return landmarker;
}

export async function PoseDetectionOnImage(uri: string) {
  const image = new Image();
  image.src = uri;
  await image.decode();
  const result = (await loadPoseModel()).detect(image);
  return { results: [{ landmarks: result.landmarks }] };
}
