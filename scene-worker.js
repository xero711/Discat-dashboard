(() => {
  "use strict";

  const query = typeof self !== "undefined" && self.location ? self.location.search || "" : "";
  importScripts(`./scene-renderer.js${query}`);

  const api = globalThis.__DISCAT_SCENE_RENDERER__;
  let renderer = null;

  self.onmessage = (event) => {
    const msg = event && event.data;
    if (!msg || typeof msg.type !== "string") {
      return;
    }

    if (msg.type === "init") {
      if (renderer) {
        renderer.destroy();
        renderer = null;
      }
      if (!api || !msg.canvas) {
        self.postMessage({ type: "init-error", reason: "missing-renderer-or-canvas" });
        return;
      }
      try {
        renderer = api.createWebGlSceneRenderer(msg.canvas, {
          width: msg.width,
          height: msg.height,
          dpr: msg.dpr,
          product: msg.product,
          theme: msg.theme,
        });
        if (!renderer) {
          self.postMessage({ type: "init-error", reason: "worker-webgl-unavailable" });
          return;
        }
        self.postMessage({ type: "ready" });
      } catch {
        self.postMessage({ type: "init-error", reason: "worker-init-exception" });
      }
      return;
    }

    if (!renderer) {
      return;
    }

    if (msg.type === "resize") {
      renderer.resize(msg.width, msg.height, msg.dpr);
    } else if (msg.type === "state") {
      renderer.setState(msg.product, msg.theme, Boolean(msg.transition));
    } else if (msg.type === "pause") {
      renderer.pause();
    } else if (msg.type === "resume") {
      renderer.start();
    } else if (msg.type === "destroy") {
      renderer.destroy();
      renderer = null;
    }
  };
})();
