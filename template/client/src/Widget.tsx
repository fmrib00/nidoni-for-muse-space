// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// The card for the phone's home screen: a small picture of the room, the weather and what is due today.
// The phone shows a still picture of this page, so nothing moves and nothing can be tapped.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api } from "./api";

type Card = Awaited<ReturnType<typeof api.readCard>>;
const W = {
  hans: { none: "今天没有要办的事", more: "还有 {0} 件", rain: "正在下雨，带伞", snow: "正在下雪", rainAt: "{0} 左右有雨，带伞", snowAt: "{0} 左右有雪", work: "Muse 正在做 {0} 件，接下来 {1} 件", late: "已过期", empty: "打开房间一次，这里就有画面了", trouble: "没有读到，稍后会再试", sky: ["雷雨", "雨夹雪", "雪", "雨", "雾", "多云", "阴", "晴"] },
  hant: { none: "今天沒有要辦的事", more: "還有 {0} 件", rain: "正在下雨，帶傘", snow: "正在下雪", rainAt: "{0} 左右有雨，帶傘", snowAt: "{0} 左右有雪", work: "Muse 正在做 {0} 件，接下來 {1} 件", late: "已過期", empty: "打開房間一次，這裡就有畫面了", trouble: "沒有讀到，稍後會再試", sky: ["雷雨", "雨夾雪", "雪", "雨", "霧", "多雲", "陰", "晴"] },
  en: { none: "Nothing due today", more: "{0} more", rain: "Raining, take an umbrella", snow: "Snowing", rainAt: "Rain from about {0}", snowAt: "Snow from about {0}", work: "Muse: {0} running, {1} coming up", late: "overdue", empty: "Open the room once to see it here", trouble: "Could not read. It tries again later", sky: ["Thunder", "Sleet", "Snow", "Rain", "Fog", "Partly cloudy", "Cloudy", "Clear"] },
};
const fill = (s: string, ...a: (string | number)[]) => s.replace(/\{(\d)\}/g, (_, i: string) => String(a[+i]));
const KINDS = [/thunder/, /sleet/, /snow/, /rain/, /fog/, /partlycloudy/, /cloudy/, /./];
const two = (n: number) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const clock = (t: number) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}`; };

/** Now, and the first wet hour of the next twelve. */
function outside(sky: Card["sky"], t: (typeof W)["en"]): { now: string; next: string } {
  const at = Date.now(), h = [...sky.hours].reverse().find((x) => x.at <= at && at - x.at < 7 * 3_600_000);
  if (!sky.city || !h) return { now: "", next: "" };
  const wet = sky.hours.find((x) => x.at > at - 3_600_000 && x.at < at + 12 * 3_600_000 && x.rain >= 0.2), snow = /snow/.test(wet?.sky ?? "");
  const kind = KINDS.findIndex((k) => k.test(h.sky));
  return { now: `${sky.city} ${Math.round(h.temp)}° ${kind < 0 ? "" : t.sky[kind]}`, next: !wet ? "" : wet.at <= at ? (snow ? t.snow : t.rain) : fill(snow ? t.snowAt : t.rainAt, clock(wet.at)) };
}

export function Widget() {
  const [card, setCard] = useState<Card | null>(null), [bad, setBad] = useState(false);
  const [box, setBox] = useState({ w: window.innerWidth, h: window.innerHeight });
  const list = useRef<HTMLDivElement | null>(null), [fit, setFit] = useState(8);
  useEffect(() => {
    const size = () => { setBox({ w: window.innerWidth, h: window.innerHeight }); setFit(8); };
    addEventListener("resize", size);
    const day = today();
    void (async () => {
      try {
        const first = await api.readCard({ day });
        setCard(first);
        // The room's server asks the weather service only when the last look is over three hours old.
        if (first.sky.city) {
          const sky = await api.refreshWeather({});
          setFit(8);
          setCard({ ...first, sky });
        }
      } catch {
        setBad(true);
      }
    })();
    return () => removeEventListener("resize", size);
  }, []);
  // As many lines as there is room for, and never half a line.
  useLayoutEffect(() => {
    const e = list.current;
    if (e && e.scrollHeight > e.clientHeight + 1 && fit > 0) setFit(fit - 1);
  });
  const t = W[card?.lang ?? (/^zh-(tw|hk|mo|hant)/i.test(navigator.language) ? "hant" : /^zh/i.test(navigator.language) ? "hans" : "en")];
  const small = box.w < 250, tall = box.h > 230, side = !small && !tall, day = today();
  const wall = card?.face?.wall ?? "#f3e4d2", ink = card?.face?.ink ?? "#3a2a24", sky = card ? outside(card.sky, t) : { now: "", next: "" };
  const things = card?.things ?? [], shown = things.slice(0, fit), rest = things.length - shown.length + (card?.more ?? 0);
  const one = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;
  const face = card?.face ? { backgroundImage: `url(${card.face.img})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" } : {};
  return (
    <div style={{ position: "fixed", inset: 0, boxSizing: "border-box", overflow: "hidden", background: wall, color: ink, fontFamily: "system-ui, sans-serif", display: "flex", flexDirection: side ? "row" : "column", paddingTop: tall ? 14 : 0 }}>
      {card?.face && <div style={{ flex: side ? "0 0 46%" : tall ? `0 0 ${Math.min(box.w * 0.68, box.h * 0.56)}px` : "1 1 0", ...face }} />}
      <div style={{ flex: small && card?.face ? "none" : "1 1 0", minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", gap: 4, padding: small ? "4px 14px 12px" : side ? "14px 16px 12px 6px" : "4px 18px 16px", lineHeight: 1.35 }}>
        {sky.now && <div style={{ ...one, fontSize: small ? 13 : 16, fontWeight: 700 }}>{sky.now}</div>}
        {sky.next && !small && <div style={{ ...one, fontSize: 13 }}>{sky.next}</div>}
        {small ? <div style={{ ...one, fontSize: 13 }}>{sky.next || (things[0] ? things[0].title : card ? t.none : bad ? t.trouble : "")}</div> : (
          <div ref={list} style={{ flex: "1 1 0", minHeight: 0, overflow: "hidden", fontSize: 15, display: "flex", flexDirection: "column", gap: 3 }}>
            {bad && !card && <div>{t.trouble}</div>}
            {card && !card.face && <div style={{ fontSize: 13 }}>{t.empty}</div>}
            {card && !things.length && <div>{t.none}</div>}
            {shown.map((x, i) => (
              <div key={i} style={{ display: "flex", gap: 8, flex: "none" }}>
                <span style={{ ...one, flex: "0 1 auto" }}>{x.title}</span>
                <span style={{ flex: "none", fontSize: 13, opacity: 0.8, marginLeft: "auto" }}>{x.due.slice(0, 10) < day ? t.late : x.due.slice(11)}</span>
              </div>
            ))}
            {rest > 0 && <div style={{ fontSize: 13, opacity: 0.8, flex: "none" }}>{fill(t.more, rest)}</div>}
            {tall && card?.work.on === 1 && <div style={{ ...one, fontSize: 13, opacity: 0.8, flex: "none" }}>{fill(t.work, card.work.doing, card.work.plan)}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
