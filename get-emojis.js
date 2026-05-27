import { access, writeFile } from "fs/promises";

const source = "noto" || "openmoji";

const txt = await fetch(
  "https://www.unicode.org/Public/17.0.0/emoji/emoji-test.txt",
).then((res) => res.text());

const results = {};
const lines = txt.split("\n");

let done = 0;

await Promise.all(
  lines.map(async (line) => {
    if (line[0] === "#") {
      return;
    }
    if (!line.trim()) {
      return;
    }
    const emoji = line.split(";")[0].trim().split(" ").join("-").toUpperCase();

    const url =
      source === "noto"
        ? `https://raw.githubusercontent.com/googlefonts/noto-emoji/refs/heads/main/svg/emoji_u${emoji
            .split("-")
            .join("_")
            .toLowerCase()}.svg`
        : `https://raw.githubusercontent.com/hfg-gmuend/openmoji/refs/heads/master/color/svg/${emoji}.svg`;

    const url2 =
      source === "noto"
        ? `https://raw.githubusercontent.com/googlefonts/noto-emoji/refs/heads/main/third_party/region-flags/waved-svg/emoji_u${emoji
            .split("-")
            .join("_")
            .toLowerCase()}.svg`
        : null;

    const filename = `${emoji.split("-").join("_").toLowerCase()}.svg`;

    if (await exists(`./dist/svg/${filename}`)) {
      console.log(`Exists: ${filename}`);
    } else {
      try {
        const svg = await fetchEmoji(url);
        await writeFile(`./dist/svg/${filename}`, svg, "utf8");
        console.log(`Saved: ${filename}`);
      } catch (err) {
        console.error(url2);
        console.error(err);
        if (url2) {
          try {
            const svg = await fetchEmoji(url2);
            await writeFile(`./dist/svg/${filename}`, svg, "utf8");
            console.log(`Saved: ${filename}`);
          } catch (err) {
            console.error(url2);
            console.error(err);
          }
        }
      }
    }
  }),
);

console.log("Done.");

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch (err) {
    return false;
  }
}

async function fetchEmoji(url) {
  const svg = await fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        if (res.status !== 404) {
          console.error(`Error ${res.status}, trying again...`);
          await new Promise((resolve) => {
            setTimeout(resolve, 1000);
          });
          return fetchEmoji(url);
        }
        throw new Error(`Not found: ${url}`);
      }
      return res;
    })
    .then((res) => res.text());

  return svg;
}
