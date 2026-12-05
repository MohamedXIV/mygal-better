// Paintable lighting values for the window and the indoor ambient. Angles
// point *into* the room. Minute 1440 matches midnight for a continuous wrap.
const LIGHTING = [
  { minute: 0, ambient: .30, sky: [.47, .59, .85], sun: 0, color: [1, .79, .61], azimuth: .55, elevation: .13 },
  { minute: 330, ambient: .32, sky: [.54, .64, .87], sun: 0, color: [1, .79, .61], azimuth: -.70, elevation: .10 },
  { minute: 510, ambient: .68, sky: [.88, .91, 1], sun: .76, color: [1, .86, .66], azimuth: -.32, elevation: .43 },
  { minute: 780, ambient: .78, sky: [.96, .95, .94], sun: .96, color: [1, .95, .82], azimuth: .03, elevation: .65 },
  { minute: 1080, ambient: .51, sky: [.87, .73, .74], sun: .56, color: [1, .60, .34], azimuth: .47, elevation: .24 },
  { minute: 1200, ambient: .30, sky: [.47, .59, .85], sun: 0, color: [1, .79, .61], azimuth: .55, elevation: .13 },
  { minute: 1440, ambient: .30, sky: [.47, .59, .85], sun: 0, color: [1, .79, .61], azimuth: .55, elevation: .13 },
];

export function sampleHomeLighting(minutes) {
  const minute = Number.isFinite(minutes) ? ((minutes % 1440) + 1440) % 1440 : 510;
  const next = LIGHTING.findIndex(sample => sample.minute > minute);
  const a = LIGHTING[next - 1], b = LIGHTING[next];
  const t = (minute - a.minute) / (b.minute - a.minute);
  const mix = (x, y) => x + (y - x) * t;
  return {
    ambient: mix(a.ambient, b.ambient),
    sky: a.sky.map((channel, i) => mix(channel, b.sky[i])),
    sun: mix(a.sun, b.sun),
    color: a.color.map((channel, i) => mix(channel, b.color[i])),
    direction: [mix(a.azimuth, b.azimuth), -mix(a.elevation, b.elevation), -1],
  };
}
