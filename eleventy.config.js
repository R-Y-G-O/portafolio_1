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

  // Configurar Liquid para que sea compatible con Jekyll (archivos sin comillas en include)
  eleventyConfig.setLiquidOptions({
    dynamicPartials: false
  });

  // Copiar archivos estáticos directamente a la carpeta de salida (_site)
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("imagenes");
  eleventyConfig.addPassthroughCopy("videos");
  eleventyConfig.addPassthroughCopy("cv");
  eleventyConfig.addPassthroughCopy("certificados");
  eleventyConfig.addPassthroughCopy("proyectos_realizados");

  // Unificar y minificar CSS en un solo archivo para reducir peticiones HTTP
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    const cssParts = CSS_BUNDLE_ORDER.map(file =>
      fs.readFileSync(path.join(__dirname, "estilos", file), "utf8")
    );
    const outDir = path.join(__dirname, dir.output, "estilos");
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "bundle.min.css"), minifyCss(cssParts.join("\n")), "utf8");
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
