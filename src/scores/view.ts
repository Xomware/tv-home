import { esc } from "../html";
import type { Game, Side } from "./espn";
import type { Ticker } from "./feed";
import { type Card, daysUntil, statusText } from "./games";
import { LEAGUES } from "./leagues";

// ESPN serves light-ground logos under 500/ and dark-ground ones under 500-dark/.
export type LogoVariant = "500" | "500-dark";

export function logo(url: string, abbr: string, color: string, size: number, variant: LogoVariant): string {
  const src = url.replace("/500/scoreboard/", "/500/").replace("/500/", `/${variant}/`);
  return (
    `<span class="lo" style="--s:${size}px;--tc:${esc(color || "#4A4E5A")}"><b>${esc(abbr)}</b>` +
    (src ? `<img src="${esc(src)}" alt="" loading="lazy">` : "") +
    `</span>`
  );
}

const sideLogo = (s: Side, size: number, v: LogoVariant) => logo(s.logo, s.abbr, s.color, size, v);

function chip(text: string, live = false): string {
  return `<span class="chip${live ? " live" : ""}">${live ? '<i class="dot"></i>' : ""}${esc(text)}</span>`;
}

function scoreRows(g: Game, v: LogoVariant): string {
  const a = Number(g.away.score);
  const h = Number(g.home.score);
  return [g.away, g.home]
    .map((s) => {
      if (g.state === "pre") {
        const rec = s.record ? `<span class="rec">${esc(s.record)}</span>` : "";
        return `<span class="r">${sideLogo(s, 44, v)}<span class="ab">${esc(s.abbr)}</span>${rec}</span>`;
      }
      const lead = (s === g.away ? a > h : h > a) ? " lead" : "";
      return (
        `<span class="r${lead}">${sideLogo(s, 44, v)}<span class="ab">${esc(s.abbr)}</span>` +
        `<span class="sc">${esc(s.score)}</span></span>`
      );
    })
    .join("");
}

function cardBody(c: Card, now: number, v: LogoVariant): { chip: string; body: string; label: string } {
  const league = LEAGUES[c.team.league];
  const own = logo(
    `https://a.espncdn.com/i/teamlogos/${league.logos}/500/${c.team.team}.png`,
    c.team.abbr,
    c.team.accent,
    44,
    v,
  );
  if (c.game) {
    const g = c.game;
    const status = statusText(g, league, now);
    const teams = [g.away, g.home].map((s) => `${s.name} ${g.state === "pre" ? "" : s.score}`.trim()).join(", ");
    return { chip: chip(status, g.state === "in"), body: scoreRows(g, v), label: `${teams}, ${status}` };
  }
  if (c.unavailable) {
    const body = `<span class="r">${own}<span class="ab">${c.team.abbr}</span></span><span class="r sub">Scores unavailable</span>`;
    return { chip: "", body, label: "scores unavailable" };
  }
  if (c.opener) {
    const days = daysUntil(c.opener, now);
    const body =
      `<span class="r">${own}<span class="ab big">${days}</span><span class="ab">${days === 1 ? "day" : "days"}</span></span>` +
      `<span class="r sub">until ${league.opener}</span>`;
    return { chip: chip("Offseason"), body, label: `${days} days until ${league.opener}` };
  }
  const body = `<span class="r">${own}<span class="ab">${c.team.abbr}</span></span><span class="r sub">No games scheduled</span>`;
  return { chip: chip("Offseason"), body, label: "offseason, no games scheduled" };
}

export function teamCards(cards: Card[], now: number, v: LogoVariant): string {
  return cards
    .map((c) => {
      const { chip, body, label } = cardBody(c, now, v);
      const name = LEAGUES[c.team.league].card;
      return (
        `<button type="button" class="card" data-focus data-key="${c.team.league}-${c.team.team}" data-app="${c.team.app}" ` +
        `style="--ac:${c.team.accent}" aria-label="${esc(`${name} ${c.team.abbr}: ${label}`)}">` +
        `<span class="card-head"><span class="lg">${name}</span>${chip}</span>${body}</button>`
      );
    })
    .join("");
}

function tickerItems(tickers: Ticker[], now: number, v: LogoVariant): string {
  return tickers
    .map(({ league, games }) => {
      const items = games.map((g) => {
        const sides = [g.away, g.home]
          .map(
            (s) =>
              `${sideLogo(s, 32, v)}<b>${esc(s.abbr)}</b><span class="n">${g.state === "pre" ? "" : esc(s.score)}</span>`,
          )
          .join("");
        const dot = g.state === "in" ? '<i class="dot"></i>' : "";
        return `<li class="tg ${g.state}">${sides}<em>${dot}${esc(statusText(g, LEAGUES[league], now))}</em></li>`;
      });
      return `<li class="tl">${LEAGUES[league].ticker}</li>${items.join("")}`;
    })
    .join("");
}

// Two copies of the list side by side scroll as one loop; the second is hidden from readers.
export function ticker(tickers: Ticker[], now: number, v: LogoVariant): string {
  if (!tickers.length) return `<p class="ticker-empty">No league games today</p>`;
  const items = tickerItems(tickers, now, v);
  const count = tickers.reduce((n, t) => n + t.games.length, 0);
  return `<div class="track" style="--dur:${count * 5}s"><ul>${items}</ul><ul aria-hidden="true">${items}</ul></div>`;
}
