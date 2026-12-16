/**
 * The phone's camera and gallery, for the browser: a live camera view with a countdown (so
 * people can step back into frame), a file picker, and a sample photo for anyone who'd rather
 * not use their own.
 */
import { loadPoseModel } from "./pose";

type Options = { maxWidth: number; maxHeight: number; quality: number };

function toAsset(source: CanvasImageSource, w: number, h: number, o: Options, mirror = false) {
  const k = Math.min(1, o.maxWidth / w, o.maxHeight / h);
  // The app turns away photos under 640 × 480, so small ones are scaled up to its limit.
  const scale = Math.max(k, Math.min(640 / w, 1.6));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (mirror) ctx.setTransform(-1, 0, 0, 1, canvas.width, 0);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const uri = canvas.toDataURL("image/jpeg", o.quality);
  const base64 = uri.slice(uri.indexOf(",") + 1);
  return {
    assets: [
      {
        uri,
        base64,
        width: canvas.width,
        height: canvas.height,
        fileSize: Math.round((base64.length * 3) / 4),
        type: "image/jpeg",
      },
    ],
  };
}

async function fromUrl(url: string, o: Options) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return toAsset(image, image.naturalWidth, image.naturalHeight, o);
}

const style = document.createElement("style");
style.textContent = `
.cam{position:fixed;inset:0;z-index:50;background:#0b1730;color:#fff;display:flex;flex-direction:column;font:500 14px/1.4 system-ui,sans-serif}
.cam-view{position:relative;flex:1;min-height:0;overflow:hidden;display:grid;place-items:center;text-align:center}
.cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform:scaleX(-1)}
.cam p{margin:0;padding:0 34px;opacity:.85;position:relative}
.cam b{position:absolute;font-size:120px;font-weight:800;text-shadow:0 4px 30px #000a}
.cam-bar{display:grid;gap:10px;padding:16px 18px 24px;background:#0b1730}
.cam button{font:700 15px system-ui,sans-serif;border:0;border-radius:14px;padding:13px;cursor:pointer;background:#ffffff1f;color:#fff}
.cam button:hover{background:#ffffff33}.cam button.main{background:#fff;color:#0b1730}
.cam button:disabled{opacity:.45;cursor:default}
.cam button:focus-visible{outline:3px solid #7db2ff;outline-offset:2px}
.cam-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cam small{text-align:center;opacity:.65;font-size:12px}`;
document.head.append(style);

function open(o: Options, live: boolean): Promise<any> {
  void loadPoseModel().catch(() => {});
  return new Promise((resolve) => {
    const root = document.createElement("div");
    root.className = "cam";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", live ? "Take a photo" : "Choose a photo");
    root.innerHTML = `
      <div class="cam-view"><video playsinline muted hidden></video><p>${
        live ? "Use your camera, or try the sample photo." : "Choose a photo, or try the sample photo."
      }</p></div>
      <div class="cam-bar">
        ${live ? '<button class="main" data-a="camera">Turn on the camera</button>' : ""}
        <div class="cam-row"><button data-a="sample">Use the sample photo</button><button data-a="file">Choose a photo</button></div>
        <button data-a="cancel">Cancel</button>
        <small>Photos stay on your device.</small>
      </div>`;
    const video = root.querySelector("video")!;
    const view = root.querySelector(".cam-view")!;
    const note = root.querySelector("p")!;
    const main = root.querySelector<HTMLButtonElement>('[data-a="camera"]');
    let stream: MediaStream | null = null;
    let closed = false;

    const close = (result: unknown) => {
      closed = true;
      stream?.getTracks().forEach((t) => t.stop());
      root.remove();
      resolve(result);
    };
    const start = async () => {
      main!.disabled = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: "user" },
        });
        if (closed) return stream.getTracks().forEach((t) => t.stop());
        video.srcObject = stream;
        video.hidden = false;
        await video.play();
        note.textContent = "";
        main!.textContent = "Take the photo in 5 seconds";
        main!.dataset.a = "shoot";
      } catch {
        note.textContent = "The camera isn't available. Allow it in your browser, or use the sample photo.";
      }
      main!.disabled = false;
    };
    const shoot = async () => {
      main!.disabled = true;
      const count = document.createElement("b");
      view.append(count);
      for (let i = 5; i > 0 && !closed; i--) {
        count.textContent = String(i);
        await new Promise((r) => setTimeout(r, 1000));
      }
      if (!closed) close(toAsset(video, video.videoWidth, video.videoHeight, o));
    };
    root.addEventListener("click", (e) => {
      const action = (e.target as HTMLElement).dataset.a;
      if (action === "camera") void start();
      if (action === "shoot") void shoot();
      if (action === "cancel") close({ didCancel: true });
      if (action === "sample") void fromUrl("./sample.jpg", o).then(close);
      if (action === "file") {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = () => {
          const file = input.files?.[0];
          if (!file) return;
          const url = URL.createObjectURL(file);
          fromUrl(url, o)
            .catch(() => ({ errorCode: "others", errorMessage: "That photo could not be opened." }))
            .then(close)
            .finally(() => URL.revokeObjectURL(url));
        };
        input.click();
      }
    });
    document.body.append(root);
    root.querySelector("button")!.focus();
  });
}

export const launchCamera = (o: Options) => open(o, true);
export const launchImageLibrary = (o: Options) => open(o, false);
