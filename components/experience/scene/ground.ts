import { smooth } from "@/components/experience/state";

/** How dark the ground is at chapter position c: black for the T-Rex and the projects, lime elsewhere. */
export function darkness(c: number) {
  return smooth(c, 2.8, 3.02) * (1 - smooth(c, 9.0, 9.5));
}
