import {
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Latin,
  EB_Garamond,
  IBM_Plex_Sans,
  Instrument_Serif,
  Inter,
  Source_Serif_4,
  STIX_Two_Text,
} from "next/font/google";

/* Site fonts are preloaded. Document fonts download only when a template
 * that uses them is on screen. */
const inter = Inter({ subsets: ["latin"], variable: "--f-inter" });
const anek = Anek_Latin({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--f-anek",
});

const garamond = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--f-garamond",
  preload: false,
});
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--f-plex",
  preload: false,
});
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--f-instrument",
  preload: false,
});
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--f-source-serif",
  preload: false,
});
const stix = STIX_Two_Text({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--f-stix",
  preload: false,
});
const devanagari = Anek_Devanagari({
  subsets: ["devanagari"],
  variable: "--f-devanagari",
  preload: false,
});
const gujarati = Anek_Gujarati({
  subsets: ["gujarati"],
  variable: "--f-gujarati",
  preload: false,
});

/** Goes on <html>, so :root tokens in globals.css can read the variables. */
export const fontVariables = [
  inter,
  anek,
  garamond,
  plex,
  instrument,
  sourceSerif,
  stix,
  devanagari,
  gujarati,
]
  .map((font) => font.variable)
  .join(" ");
