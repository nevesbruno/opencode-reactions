const lightSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\">\n  <g stroke=\"#1f2328\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <circle cx=\"10.5\" cy=\"12\" r=\"7\"/>\n    <path d=\"M7.6 10.2h.01\"/>\n    <path d=\"M11.4 10.2h.01\"/>\n    <path d=\"M7.8 13.4c.7 1.2 1.8 1.9 3.2 1.9s2.5-.7 3.2-1.9\"/>\n    <path d=\"M18 3.5v5\"/>\n    <path d=\"M15.5 6h5\"/>\n  </g>\n  <g fill=\"#1f2328\">\n    <circle cx=\"7.6\" cy=\"10.2\" r=\"0.8\"/>\n    <circle cx=\"11.4\" cy=\"10.2\" r=\"0.8\"/>\n  </g>\n</svg>";
const darkSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\">\n  <g stroke=\"#e6edf3\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <circle cx=\"10.5\" cy=\"12\" r=\"7\"/>\n    <path d=\"M7.6 10.2h.01\"/>\n    <path d=\"M11.4 10.2h.01\"/>\n    <path d=\"M7.8 13.4c.7 1.2 1.8 1.9 3.2 1.9s2.5-.7 3.2-1.9\"/>\n    <path d=\"M18 3.5v5\"/>\n    <path d=\"M15.5 6h5\"/>\n  </g>\n  <g fill=\"#e6edf3\">\n    <circle cx=\"7.6\" cy=\"10.2\" r=\"0.8\"/>\n    <circle cx=\"11.4\" cy=\"10.2\" r=\"0.8\"/>\n  </g>\n</svg>";

module.exports = {
  light: "data:image/svg+xml;utf8," + encodeURIComponent(lightSvg),
  dark: "data:image/svg+xml;utf8," + encodeURIComponent(darkSvg),
};
