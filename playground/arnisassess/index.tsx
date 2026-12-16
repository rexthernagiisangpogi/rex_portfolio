import { AppRegistry } from "react-native";

import App from "@app/App";

AppRegistry.registerComponent("ArnisAssess", () => App);
AppRegistry.runApplication("ArnisAssess", { rootTag: document.getElementById("root")! });
