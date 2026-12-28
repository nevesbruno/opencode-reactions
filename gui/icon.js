const lightSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\">\n  <g stroke=\"#1f2328\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <circle cx=\"9\" cy=\"13.5\" r=\"6.8\"/>\n    <path d=\"M6.4 14.9c.7 1.3 1.9 2 3.4 2s2.7-.7 3.4-2\"/>\n    <path d=\"M19 1.5v5\"/>\n    <path d=\"M16.5 4h5\"/>\n  </g>\n  <g fill=\"#1f2328\">\n    <circle cx=\"6.6\" cy=\"11.6\" r=\"1\"/>\n    <circle cx=\"11.4\" cy=\"11.6\" r=\"1\"/>\n  </g>\n</svg>";
const darkSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\">\n  <g stroke=\"#f0f6fc\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <circle cx=\"9\" cy=\"13.5\" r=\"6.8\"/>\n    <path d=\"M6.4 14.9c.7 1.3 1.9 2 3.4 2s2.7-.7 3.4-2\"/>\n    <path d=\"M19 1.5v5\"/>\n    <path d=\"M16.5 4h5\"/>\n  </g>\n  <g fill=\"#f0f6fc\">\n    <circle cx=\"6.6\" cy=\"11.6\" r=\"1\"/>\n    <circle cx=\"11.4\" cy=\"11.6\" r=\"1\"/>\n  </g>\n</svg>";

module.exports = {
  light: "data:image/svg+xml;utf8," + encodeURIComponent(lightSvg),
  dark: "data:image/svg+xml;utf8," + encodeURIComponent(darkSvg),
};
