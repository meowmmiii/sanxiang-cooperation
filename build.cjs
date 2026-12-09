const fs = require("node:fs");
const path = require("node:path");

const source = path.join(__dirname, "src");
const output = path.join(__dirname, "dist");
const finalDeck = path.join(__dirname, "presentation.html");

if (fs.existsSync(finalDeck)) {
  // presentation.html is the final self-contained deck. It wins over the modular
  // template and needs nothing from src/, so CI builds stay independent of it.
  // Embedded base64 images are extracted into media/embedded/ so phones only
  // download a small HTML shell first, then load images on demand.
  const crypto = require("node:crypto");
  const mimeExt = { png: "png", jpeg: "jpg", webp: "webp" };
  fs.rmSync(path.join(output, "media", "embedded"), { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
  const seen = new Map();
  let count = 0;
  const deck = fs.readFileSync(finalDeck, "utf8").replace(
    /data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)/g,
    (_, kind, data) => {
      const hash = crypto.createHash("sha1").update(data).digest("hex").slice(0, 12);
      if (seen.has(hash)) return seen.get(hash);
      const name = `media/embedded/img-${String(++count).padStart(3, "0")}-${hash}.${mimeExt[kind]}`;
      const target = path.join(output, name);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, Buffer.from(data, "base64"));
      seen.set(hash, name);
      return name;
    }
  );
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, "index.html"), deck);
  fs.writeFileSync(path.join(output, ".nojekyll"), "");
  console.log(`Built dist/index.html from presentation.html (${deck.length} bytes html, ${count} images extracted).`);
  return;
}

const read = (name) => fs.readFileSync(path.join(source, name), "utf8");

function images(folder) {
  const directory = "media/" + folder;
  return Object.fromEntries(
    fs.readdirSync(path.join(source, directory))
      .sort()
      .map((name) => [path.parse(name).name, `${directory}/${name}`]),
  );
}

const sections = {
  STYLE: read("site.css"),
  MEDIA: "window.projectScreens=" + JSON.stringify(images("screens")) + ";\nwindow.recordImages=" + JSON.stringify(images("covers")) + ";\nwindow.brandMarks=" + JSON.stringify({ ...images("marks"), sanxiang: "media/seals.png" }) + ";",
  RECORDS: read("record-player.js") + "\n" + read("records.js"),
  INTERACTION: [read("position-fall.js"), read("interaction.js"), read("research-dial.js"), read("pilot-collages.js"), read("partner-tree.js"), read("bird-trail.js"), read("paper-ripples.js")].join("\n"),
};

const html = read("page.html")
  .replace("{{LOGO}}", "media/seals.png")
  .replace(/\/\* (STYLE|MEDIA|RECORDS|INTERACTION|SHORE) \*\//g, (_, key) => sections[key]);

fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(source, "media"), path.join(output, "media"), { recursive: true });
fs.writeFileSync(path.join(output, "index.html"), html);
fs.writeFileSync(path.join(output, ".nojekyll"), "");
console.log(`Built dist/index.html (${fs.statSync(path.join(output, "index.html")).size} bytes) with external media assets.`);

if (process.argv.includes("--standalone")) {
  const mime = { jpg: "image/jpeg", webp: "image/webp", png: "image/png", webm: "video/webm" };
  const embedded = html.replace(/media\/[\w./-]+\.(jpg|webp|png|webm)\b/g, (file, extension) => {
    const bytes = fs.readFileSync(path.join(source, file));
    return `data:${mime[extension]};base64,${bytes.toString("base64")}`;
  });
  fs.writeFileSync(path.resolve(__dirname, "..", "三向合作-毛玻璃画廊.html"), embedded);
}
