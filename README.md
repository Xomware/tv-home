# tv-home

A custom home screen for our two TVs: the living-room Samsung (Tizen) and the deck LG
(webOS). App tiles, live scores for our teams, clock and weather, and switchable themes.

It is a 1920×1080 web app. In a browser it scales to fit the window, so it runs on a laptop:

```bash
npm install
npm run dev            # living room
                       # add ?tv=deck for the deck TV
```

Remote stand-ins: arrow keys move focus, Enter selects, Backspace is Back, and keys 1-4
are the red, green, yellow and blue colour buttons.

Design and plan: `xom-research/tv-launcher/PLAN.md` and its mockups.
