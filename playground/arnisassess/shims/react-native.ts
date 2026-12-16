/** react-native-web, with the few differences this app would notice smoothed over. */
import { createElement, forwardRef } from "react";
import { StyleSheet as WebStyleSheet, View as WebView } from "react-native-web";

export * from "react-native-web";
export { default } from "react-native-web";
export { Alert } from "./alert";

type Style = Record<string, any>;

// The newer gradient style has another name on the web.
export const StyleSheet = {
  ...WebStyleSheet,
  create: (styles: Record<string, Style>) =>
    WebStyleSheet.create(
      Object.fromEntries(
        Object.entries(styles).map(([name, { experimental_backgroundImage, ...style }]) => [
          name,
          experimental_backgroundImage
            ? { ...style, backgroundImage: experimental_backgroundImage }
            : style,
        ]),
      ),
    ),
};

// On phones a side's own border width always beats `borderWidth`; on the web the last one wins.
// The app's icons are drawn with borders, so they rely on it.
const SIDES = ["Top", "Right", "Bottom", "Left"];
export const View = forwardRef<unknown, any>(function View({ style, ...props }, ref) {
  const flat: Style = WebStyleSheet.flatten(style) ?? {};
  if (flat.borderWidth !== undefined && SIDES.some((s) => flat[`border${s}Width`] !== undefined)) {
    const { borderWidth, ...rest } = flat;
    for (const s of SIDES) rest[`border${s}Width`] ??= borderWidth;
    style = rest;
  }
  return createElement(WebView, { ...props, style, ref });
});

export const PermissionsAndroid = {
  PERMISSIONS: { CAMERA: "camera" },
  RESULTS: { GRANTED: "granted" },
  request: async () => "granted",
};
export const TurboModuleRegistry = { get: () => null, getEnforcing: () => ({}) };
