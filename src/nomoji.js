import emojiCodes from "./emojicodes.js";

if (typeof String.prototype.codePointAt !== "function") {
  Object.defineProperty(String.prototype, "codePointAt", {
    configurable: true,
    writable: true,
    value: function (position) {
      if (this == null) {
        throw new TypeError("String.prototype.codePointAt called on null or undefined");
      }

      const string = String(this);
      const size = string.length;
      let index = Number(position);

      if (index !== index || index === 0) {
        index = 0;
      } else if (index !== Infinity && index !== -Infinity) {
        index = index > 0 ? Math.floor(index) : Math.ceil(index);
      }

      if (index < 0 || index >= size) {
        return undefined;
      }

      index = Math.floor(index);
      const first = string.charCodeAt(index);

      if (first >= 0xd800 && first <= 0xdbff && index + 1 < size) {
        const second = string.charCodeAt(index + 1);

        if (second >= 0xdc00 && second <= 0xdfff) {
          return (first - 0xd800) * 0x400 + (second - 0xdc00) + 0x10000;
        }
      }

      return first;
    },
  });
}

const replaceChars = ["<", ">", "?", "&", "=", ";", ":", '"', "'"].reduce(
  (lookup, char) => {
    lookup[char] = true;
    return lookup;
  },
  {}
);

export default function nomoji(txt = "", prefix = "", noSanitation = false) {
  let results = "";

  const replaceChars = {
    "<": 1,
    ">": 1,
    "?": 1,
    "&": 1,
    "=": 1,
    ";": 1,
    ":": 1,
    '"': 1,
    "'": 1,
  };

  const chars = [];

  for (const char of txt) {
    const codePoint = char.codePointAt(0).toString(16);
    chars.push([char, codePoint]);
  }

  for (let i = 0; i < chars.length; i++) {
    let emoji = emojiCodes;
    const [char, codePoint] = chars[i];

    const result = [];

    while (emoji[chars[i]?.[1]]) {
      const [char, codePoint] = chars[i++];
      result.push(codePoint);
      emoji = emoji[codePoint];
    }

    if (result.length) {
      results += `<img draggable="false" class="emoji" src="${prefix}svg/${result
        .join("_")
        .toLowerCase()}.svg">`;
      i--;
    } else {
      if (!noSanitation && replaceChars[char]) {
        results += `&#${char.charCodeAt(0)};`;
      } else {
        results += char;
      }
    }
  }

  return results;
}
