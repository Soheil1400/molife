// Wait for the new service worker rather than reloading under the old worker.
async function activateWorker(worker: ServiceWorker) {
  if (worker.state === "activated") return;
  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => finish(new Error("update_timeout")), 20_000);
    function finish(error?: Error) {
      window.clearTimeout(timeout);
      worker.removeEventListener("statechange", check);
      if (error) reject(error);
      else resolve();
    }
    function check() {
      if (worker.state === "activated") finish();
      else if (worker.state === "redundant") finish(new Error("update_failed"));
      else if (worker.state === "installed") worker.postMessage({ type: "SKIP_WAITING" });
    }
    worker.addEventListener("statechange", check);
    check();
  });
}

export async function updateWebApp() {
  if (!navigator.onLine) throw new Error("offline");
  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
    await registration.update();
    const nextWorker = registration.installing ?? registration.waiting ?? registration.active;
    if (nextWorker) await activateWorker(nextWorker);
  } else {
    const response = await fetch(window.location.href, { cache: "no-store" });
    if (!response.ok) throw new Error("update_failed");
  }
  // The navigation uses the latest server HTML and its versioned assets.
  window.location.reload();
}
