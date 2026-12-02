import { describe, expect, it } from "vitest";
import { allAppsGrid, type AppInfo, userApps } from "./installed";

const app = (id: string, name: string, show = true): AppInfo => ({
  id,
  name,
  iconPath: `file:///icons/${name}.png`,
  show,
});

const FIXTURE: AppInfo[] = [
  app("PvWgqxV3Xa.YouTubeTV", "YouTube TV"),
  app("org.tizen.netflix-app", "Netflix"),
  app("LBUAQX1exg.Hulu", "Hulu"),
  app("com.samsung.tv.aria-video", "Apple TV"),
  app("9Ur5IzDKqV.TizenYouTube", "YouTube"),
  app("gzcc4LRFBF.Peacock", "Peacock"),
  app("MCmYXNxgcu.DisneyPlus", "Disney+"),
  app("org.tizen.primevideo", "Prime Video"),
  app("30IKH0OX8U.TestBGService", "TestBGService"),
  app("com.samsung.tv.cobalt-app-1566", "YouTubeTestSuite"),
  app("com.samsung.tv.aria-engine", "aria-engine"),
  app("lib-ariafw-tv", "lib-ariafw-tv"),
  app("com.samsung.tv.aria-dummy", "aria-dummy"),
  app("org.tizen.browser", "Internet"),
  app("Ab12Cd34Ef.Hidden", "Hidden", false),
];

describe("userApps", () => {
  it("keeps the real apps, sorted by name, and drops services, engines and test suites", () => {
    expect(userApps(FIXTURE).map((a) => a.id)).toEqual([
      "com.samsung.tv.aria-video",
      "MCmYXNxgcu.DisneyPlus",
      "LBUAQX1exg.Hulu",
      "org.tizen.netflix-app",
      "gzcc4LRFBF.Peacock",
      "org.tizen.primevideo",
      "9Ur5IzDKqV.TizenYouTube",
      "PvWgqxV3Xa.YouTubeTV",
    ]);
  });

  it("keeps the known system-prefixed apps even when the TV marks them hidden", () => {
    expect(userApps([app("org.tizen.netflix-app", "Netflix", false)])).toHaveLength(1);
  });

  it("maps iconPath to icon", () => {
    expect(userApps([app("gzcc4LRFBF.Peacock", "Peacock")])).toEqual([
      { id: "gzcc4LRFBF.Peacock", name: "Peacock", icon: "file:///icons/Peacock.png" },
    ]);
  });
});

describe("allAppsGrid", () => {
  it("chunks apps into focus rows of six", () => {
    const apps = userApps(FIXTURE);
    const html = allAppsGrid(apps);
    expect(html.match(/data-row/g)).toHaveLength(2);
    expect(html.match(/data-launch=/g)).toHaveLength(apps.length);
  });

  it("escapes names and drops the img when there is no icon", () => {
    const html = allAppsGrid([{ id: "a.b", name: "<b>", icon: "" }]);
    expect(html).toContain("&lt;b&gt;");
    expect(html).not.toContain("<img");
  });

  it("shows a loading note before the list arrives and an empty note after", () => {
    expect(allAppsGrid(undefined)).toContain("Loading apps");
    expect(allAppsGrid([])).toContain("No apps found");
  });
});
