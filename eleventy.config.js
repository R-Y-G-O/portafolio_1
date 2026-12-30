const fs = require("fs");
const path = require("path");

const CSS_BUNDLE_ORDER = [
  "base.css",
  "navbar.css",
  "hero.css",
  "sections.css",
  "projects.css",
  "code.css",
  "skills.css",
  "contact.css",
  "footer.css",
  "modal.css"
];

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

module.exports = function(eleventyConfig) {
  // Evitar que Eleventy procese subproyectos estáticos o el README como páginas del sitio
  eleventyConfig.ignores.add("proyectos_realizados/**");
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.watchIgnores.add("_data/build.json");

  // Incrementar versión de compilación en cada `npm run build`
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "package.json"), "utf8"));
  const baseVersion = (pkg.version || "1.0.0").split(".").slice(0, 2).join(".");
  const dataDir = path.join(__dirname, "_data");
  const buildFile = path.join(dataDir, "build.json");
  let buildNum = 0;
  if (fs.existsSync(buildFile)) {
    try {
      buildNum = Number(JSON.parse(fs.readFileSync(buildFile, "utf8")).build) || 0;
    } catch (_) {
      buildNum = 0;
    }
  }
  if (!process.argv.includes("--serve")) {
    buildNum += 1;
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(buildFile, JSON.stringify({ build: buildNum, version: `v${baseVersion}.${buildNum}` }, null, 2), "utf8");
  }
  eleventyConfig.addGlobalData("buildVersion", `v${baseVersion}.${buildNum || 1}`);

  // Configurar Liquid para que sea compatible con Jekyll (archivos sin comillas en include)
  eleventyConfig.setLiquidOptions({
    dynamicPartials: false
  });

  // Copiar archivos estáticos directamente a la carpeta de salida (_site)
  eleventyConfig.addPassthroughCopy("estilos");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("imagenes");
  eleventyConfig.addPassthroughCopy("videos");
  eleventyConfig.addPassthroughCopy("cv");
  eleventyConfig.addPassthroughCopy("certificados");
  eleventyConfig.addPassthroughCopy("proyectos_realizados");

  // Unificar y minificar CSS antes de copiar estilos a _site (compatible con --serve y Live Server)
  eleventyConfig.on("eleventy.before", () => {
    const cssDir = path.join(__dirname, "estilos");
    const cssParts = CSS_BUNDLE_ORDER.map(file =>
      fs.readFileSync(path.join(cssDir, file), "utf8")
    );
    fs.writeFileSync(path.join(cssDir, "bundle.min.css"), minifyCss(cssParts.join("\n")), "utf8");
  });

  return {
    dir: {
      input: ".",
      includes: "_includes",
      layouts: "_layouts",
      output: "_site"
    }
  };
};
