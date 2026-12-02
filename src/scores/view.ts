import { esc } from "../html";
import type { Game, Side } from "./espn";
import type { Ticker } from "./feed";
import { type Card, daysUntil, orderCards, statusText } from "./games";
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
        return `<span class="r">${sideLogo(s, 32, v)}<span class="ab">${esc(s.abbr)}</span>${rec}</span>`;
      }
      const lead = (s === g.away ? a > h : h > a) ? " lead" : "";
      return (
        `<span class="r${lead}">${sideLogo(s, 32, v)}<span class="ab">${esc(s.abbr)}</span>` +
        `<span class="sc">${esc(s.score)}</span></span>`
      );
    })
    .join("");
}

function face(g: Game, league: (typeof LEAGUES)[keyof typeof LEAGUES], now: number, v: LogoVariant): string {
  const status = statusText(g, league, now);
  return `<span class="card-head"><span class="lg">${league.card}</span>${chip(status, g.state === "in")}</span>${scoreRows(g, v)}`;
}

function spoken(g: Game, league: (typeof LEAGUES)[keyof typeof LEAGUES], now: number): string {
  const teams = [g.away, g.home].map((s) => `${s.name} ${g.state === "pre" ? "" : s.score}`.trim()).join(", ");
  return `${teams}, ${statusText(g, league, now)}`;
}

// Only teams with a game get a card, live first. A card with an alt game crossfades between the two.
export function teamCards(cards: Card[], now: number, v: LogoVariant): string {
  const playing = orderCards(cards.filter((c) => c.game));
  if (!playing.length) return `<p class="cards-empty">No games this week</p>`;
  return playing
    .map((c) => {
      const g = c.game as Game;
      const league = LEAGUES[c.team.league];
      const label = [g, c.alt].flatMap((x) => (x ? [spoken(x, league, now)] : [])).join("; then ");
      const body = c.alt
        ? `<span class="faces" style="--t:-${now % 16_000}ms"><span class="face">${face(g, league, now, v)}</span><span class="face">${face(c.alt, league, now, v)}</span></span>`
        : face(g, league, now, v);
      return (
        `<button type="button" class="card" data-focus data-key="${c.team.league}-${c.team.team}" data-app="${c.team.app}" ` +
        `aria-label="${esc(`${league.card} ${c.team.abbr}: ${label}`)}">${body}</button>`
      );
    })
    .join("");
}

// Teams with nothing to show share one muted line beside the section heading.
export function quietTeams(cards: Card[], now: number): string[] {
  return cards
    .filter((c) => !c.game)
    .map((c) => {
      const league = LEAGUES[c.team.league];
      if (c.unavailable) return `${league.card} · Scores unavailable`;
      if (!c.opener) return `${league.card} · No games scheduled`;
      const days = daysUntil(c.opener, now);
      return `${league.card} · ${days} ${days === 1 ? "day" : "days"} to ${league.opener}`;
    });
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
