/** React Native's Alert as a small dialog: react-native-web leaves it empty. */
type Button = { text?: string; onPress?: () => void; style?: string };

const style = document.createElement("style");
style.textContent = `
.alert{position:fixed;inset:0;margin:auto;width:min(300px,84vw);height:fit-content;border:0;border-radius:20px;padding:22px;font:400 14px/1.5 system-ui,sans-serif;color:#142d3d}
.alert::backdrop{background:#0a1f3899}.alert h2{margin:0 0 6px;font-size:17px}.alert p{margin:0 0 18px;color:#6b7a8c}
.alert div{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.alert button{font:700 14px system-ui,sans-serif;border:0;border-radius:11px;padding:10px 15px;background:#e9eef5;color:#1b4a80;cursor:pointer}
.alert button.destructive{background:#b54745;color:#fff}`;
document.head.append(style);

export const Alert = {
  alert(title: string, message?: string, buttons: Button[] = [{ text: "OK" }]) {
    const box = document.createElement("dialog");
    box.className = "alert";
    const h = document.createElement("h2");
    h.textContent = title;
    const p = document.createElement("p");
    p.textContent = message ?? "";
    const row = document.createElement("div");
    for (const b of buttons) {
      const el = document.createElement("button");
      el.textContent = b.text ?? "OK";
      if (b.style === "destructive") el.className = "destructive";
      el.onclick = () => {
        box.close();
        b.onPress?.();
      };
      row.append(el);
    }
    box.append(h, p, row);
    box.addEventListener("close", () => box.remove());
    document.body.append(box);
    box.showModal();
  },
};
