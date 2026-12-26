// Makes the site's two fonts, and the CV's, from the open-source families they're based on:
//
//   public/fonts/plain-sans.woff2        Hubot Sans, cut to the characters, weights and widths in use
//   public/fonts/plain-sans-more.woff2   Its accented letters and symbols, for pages that turn out to need one
//   src/app/plain-zero.css               Mona Sans, cut to its zero, which has no slash
//   resume/fonts.css                     Mona Sans in three fixed styles, for the CV
//
// Needs hb-subset, which comes with HarfBuzz: brew install harfbuzz
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";

const ORIGINALS = "https://raw.githubusercontent.com/google/fonts/main/ofl";
/** Keep both in step with the unicode-range lines in globals.css. */
const TEXT = "20-7E,A0,A9,B7,2011,2013,2014,2018,2019,201C,201D,2022,2026";
const MORE = "A1-A8,AA-B6,B8-FF,131,152,153,201A,201E,2039,203A,20AC,2122,2212";
/** Table names that WOFF2 stores as a number, in its order. An underscore stands for a space. */
const KNOWN_TABLES = (
  "cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT " +
  "VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG_ sbix acnt avar bdat bloc bsln cvar " +
  "fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill"
)
  .split(" ")
  .map((tag) => tag.replace("_", " "));
/** Keep in step with the @font-face rule in globals.css. */
const WEIGHTS = [400, 700];
const WIDTHS = [88, 112];

const root = join(import.meta.dirname, "..");
const temp = mkdtempSync(join(tmpdir(), "fonts-"));

async function download(path) {
  const response = await fetch(`${ORIGINALS}/${encodeURI(path)}`);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const file = join(temp, path.replaceAll("/", "-"));
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  return file;
}

/** Cuts a font down and returns what's left as a map of its tables. */
function subset(file, { characters, features, style }) {
  const out = join(temp, "subset.ttf");
  execFileSync("hb-subset", [
    file,
    `--unicodes=${characters}`,
    `--layout-features=${features}`,
    `--variations=${style}`,
    "--name-IDs=0-6,13,14",
    "--no-hinting",
    "--optimize",
    `--output-file=${out}`,
  ]);
  const font = readFileSync(out);
  const tables = new Map();
  for (let at = 12; at < 12 + font.readUInt16BE(4) * 16; at += 16) {
    const start = font.readUInt32BE(at + 8);
    tables.set(font.toString("latin1", at, at + 4), font.subarray(start, start + font.readUInt32BE(at + 12)));
  }
  return tables;
}

/** Both licences reserve the original name, so a changed font needs its own. The copyright and licence stay. */
function rename(tables, family) {
  const names = { 1: family, 3: family, 4: family, 5: "Version 1.000", 6: family.replaceAll(" ", "") };
  const table = tables.get("name");
  const strings = table.readUInt16BE(4);
  const records = [];
  for (let at = 6; at < 6 + table.readUInt16BE(2) * 12; at += 12) {
    const start = strings + table.readUInt16BE(at + 10);
    const renamed = names[table.readUInt16BE(at + 6)];
    records.push({
      ids: table.subarray(at, at + 8),
      text: renamed ? Buffer.from(renamed, "utf16le").swap16() : table.subarray(start, start + table.readUInt16BE(at + 8)),
    });
  }
  const directory = Buffer.alloc(6 + records.length * 12);
  directory.writeUInt16BE(records.length, 2);
  directory.writeUInt16BE(directory.length, 4);
  let offset = 0;
  records.forEach(({ ids, text }, index) => {
    ids.copy(directory, 6 + index * 12);
    directory.writeUInt16BE(text.length, 6 + index * 12 + 8);
    directory.writeUInt16BE(offset, 6 + index * 12 + 10);
    offset += text.length;
  });
  tables.set("name", Buffer.concat([directory, ...records.map(({ text }) => text)]));
}

/** Packs the tables as WOFF2 (w3.org/TR/WOFF2), leaving out its optional glyph transform. */
function woff2(tables) {
  const varint = (value) => {
    const bytes = [value & 127];
    while ((value >>>= 7)) bytes.unshift((value & 127) | 128);
    return Buffer.from(bytes);
  };
  const padded = (length) => Math.ceil(length / 4) * 4;

  // The specification asks for this flag on any font that has been through a WOFF2 encoder.
  const head = tables.get("head");
  head.writeUInt16BE(head.readUInt16BE(16) | 0x0800, 16);

  // It also wants loca straight after glyf, and both marked when they're stored as they are.
  const order = (tag) => (tag === "loca" ? "glyf+" : tag);
  const entries = [...tables].sort(([a], [b]) => (order(a) < order(b) ? -1 : 1));
  const directory = Buffer.concat(
    entries.flatMap(([tag, table]) => {
      const known = KNOWN_TABLES.indexOf(tag);
      const untransformed = tag === "glyf" || tag === "loca" ? 0xc0 : 0;
      return [
        Buffer.from([untransformed | (known === -1 ? 63 : known)]),
        Buffer.from(known === -1 ? tag : "", "latin1"),
        varint(table.length),
      ];
    }),
  );
  const data = brotliCompressSync(Buffer.concat(entries.map(([, table]) => table)), {
    params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT,
      [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
    },
  });
  const header = Buffer.alloc(48);
  header.write("wOF2", 0, "latin1");
  header.writeUInt32BE(0x00010000, 4);
  header.writeUInt16BE(entries.length, 12);
  header.writeUInt32BE(entries.reduce((sum, [, table]) => sum + 16 + padded(table.length), 12), 16);
  header.writeUInt32BE(data.length, 20);
  header.writeUInt16BE(1, 24);
  const length = header.length + directory.length + data.length;
  header.writeUInt32BE(padded(length), 8);
  return Buffer.concat([header, directory, data], padded(length));
}

try {
  const [hubot, mona] = await Promise.all([
    download("hubotsans/HubotSans[wdth,wght].ttf"),
    download("monasans/MonaSans[wdth,wght].ttf"),
  ]);
  const everyStyle = `wght=${WEIGHTS.join(":")} wdth=${WIDTHS.join(":")}`;

  const plainSans = (characters) => {
    const sans = subset(hubot, { characters, features: "ccmp,liga,tnum", style: everyStyle });
    // Hubot Sans stores its kerning again for each weight and width, which comes to half the file. The sets
    // differ by about a third of a pixel per line of text, so this keeps one from the middle of the range.
    const kerned = subset(hubot, { characters, features: "ccmp,kern,liga,tnum", style: "wght=600 wdth=104" });
    if (!sans.get("cmap").equals(kerned.get("cmap"))) throw new Error("The two subsets number their glyphs differently.");
    sans.set("GPOS", kerned.get("GPOS"));
    sans.set("GDEF", kerned.get("GDEF"));
    rename(sans, "Plain Sans");
    return woff2(sans);
  };
  const text = plainSans(TEXT);
  const more = plainSans(MORE);
  mkdirSync(join(root, "public/fonts"), { recursive: true });
  writeFileSync(join(root, "public/fonts/plain-sans.woff2"), text);
  writeFileSync(join(root, "public/fonts/plain-sans-more.woff2"), more);

  // Without its substitutions, the zero stays plain in columns of figures too.
  const zero = subset(mona, { characters: "30", features: "", style: everyStyle });
  for (const tag of ["GSUB", "GPOS", "GDEF"]) zero.delete(tag);
  rename(zero, "Plain Zero");
  writeFileSync(
    join(root, "src/app/plain-zero.css"),
    `/*
 * Hubot Sans only has a slashed zero, which is hard to read in running text. This is one character, the plain
 * zero from its sister family, small enough to travel inside the stylesheet. Made by fonts/build.mjs.
 */
@font-face {
  font-family: "Plain Zero";
  src: url("data:font/woff2;base64,${woff2(zero).toString("base64")}") format("woff2");
  font-weight: ${WEIGHTS.join(" ")};
  font-stretch: ${WIDTHS.map((width) => `${width}%`).join(" ")};
  font-display: swap;
  unicode-range: U+30;
}
`,
  );

  // Chrome can only put a variable font into a PDF as drawings of its letters. Fixed styles go in as real fonts.
  const print = [
    { family: "Plain Print", weight: 400, width: 95 },
    { family: "Plain Print", weight: 640, width: 95 },
    { family: "Plain Print Wide", weight: 700, width: 112 },
  ].map(({ family, weight, width }) => {
    const tables = subset(mona, { characters: TEXT, features: "ccmp,kern", style: `wght=${weight} wdth=${width}` });
    rename(tables, family);
    const data = woff2(tables).toString("base64");
    return `@font-face {
  font-family: "${family}";
  src: url("data:font/woff2;base64,${data}") format("woff2");
  font-weight: ${weight};
}
`;
  });
  writeFileSync(
    join(root, "resume/fonts.css"),
    `/* The CV's fonts, cut down from Mona Sans by fonts/build.mjs. They're in here because Chrome won't load font files next to a page it opens from disk. */\n${print.join("")}`,
  );

  console.log(`Plain Sans ${text.length} bytes and ${more.length} more, Plain Zero ${woff2(zero).length} bytes`);
} finally {
  rmSync(temp, { recursive: true });
}
