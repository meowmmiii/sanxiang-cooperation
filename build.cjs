const fs = require("node:fs");
const path = require("node:path");

const source = path.join(__dirname, "src");
const output = path.join(__dirname, "dist");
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
  MEDIA: "window.projectScreens=" + JSON.stringify(images("screens")) + ";\nwindow.recordImages=" + JSON.stringify(images("covers")) + ";",
  RECORDS: read("records.js"),
  INTERACTION: read("interaction.js"),
  SHORE: read("shore.js"),
};

const html = read("page.html")
  .replace("{{LOGO}}", "media/seals.png")
  .replace(/\/\* (STYLE|MEDIA|RECORDS|INTERACTION|SHORE) \*\//g, (_, key) => sections[key]);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(source, "media"), path.join(output, "media"), { recursive: true });
fs.writeFileSync(path.join(output, "index.html"), html);
fs.writeFileSync(path.join(output, ".nojekyll"), "");
console.log(`Built dist/index.html (${fs.statSync(path.join(output, "index.html")).size} bytes) with external media assets.`);
