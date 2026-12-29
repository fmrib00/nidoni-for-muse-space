// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// The page itself is generated from web/ by tools/build.mjs.
import { useEffect, useRef } from "react";
import { api } from "./api";
import { css, html, room } from "./room/page.js";
import { Widget } from "./Widget";

// Spaces made before widgets existed have a main.tsx that always shows App.
export const App = () => (/[#&]hatch_view=widget\b/.test(location.hash) ? <Widget /> : <Room />);

function Room() {
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (root.current) return;
    // Straight under <body>, so that the room covers the whole screen and not only the area inside the host's margins.
    root.current = document.body.appendChild(document.createElement("div"));
    root.current.innerHTML = html;
    // A phone can close the page to free memory. If the room is not back after a while, offer to open it again.
    const zh = /^zh/i.test(navigator.language), again = () => {
      const load = document.getElementById("load");
      if (!load || load.querySelector("button")) return;
      const b = load.appendChild(document.createElement("button"));
      b.textContent = zh ? "重新打开房间" : "Open the room again";
      b.style.cssText = "pointer-events:auto;padding:0 18px;border-radius:14px;box-shadow:inset 0 0 0 1px currentColor";
      b.onclick = () => location.reload();
    };
    setTimeout(again, 40_000);
    void room(api).catch((e: unknown) => {
      console.error(e);
      const load = document.getElementById("load");
      if (load) load.textContent = (zh ? "房间没打开。请把这句话告诉你的 Muse：" : "The room did not open. Please tell your Muse: ") + String(e);
      again();
    });
  }, []);
  return <style>{css}</style>;
}
