const { src, dest, watch, series, parallel } = require("gulp");
const sass = require("gulp-sass")(require("sass"));
const cleanCSS = require("gulp-clean-css");
const rename = require("gulp-rename");
const minify = require("gulp-minify");
const concat = require("gulp-concat");
const terser = require("gulp-terser");
const order = require("gulp-order");
const sourcemaps = require("gulp-sourcemaps");
const path = require("path");
const chokidar = require("chokidar");

/**
 * Compiles sass files based on the given file pattern.
 * @param {string} filePattern - The file pattern that will be used for the blob.
 * @returns {Object}
 */
function compileSass(filePatterns) {
  return src(filePatterns)
    .pipe(sass().on("error", sass.logError))
    .pipe(cleanCSS())
    .pipe(dest("./assets"));
}

// Compile a single SCSS file to CSS
function compileSection(filePath) {
  const fileName = path.basename(filePath, '.scss'); // Extract filename without extension
  console.log(`Compiling: ${filePath}`); // Log the file being compiled
  return src(filePath)
    .pipe(sourcemaps.init()) // Initialize sourcemaps
    .pipe(sass().on('error', sass.logError)) // Compile SCSS to CSS
    .pipe(cleanCSS()) // Minify CSS
    .pipe(rename(`${fileName}.css`)) // Rename to match original filename with .css extension
    .pipe(sourcemaps.write('.')) // Write sourcemaps
    .pipe(dest('./assets')); // Output to assets folder
}

// Create a function
const compileThemeStyles = compileSass.bind(this, [
  "./styles/theme.scss",
  "./styles/header.scss",
  "./styles/footer.scss"
]);

/**
 * Watches changes inside the styles folder.
 */
function watchStyles() {
  // Watch all files inside the styles folder (except for exclusions) and rebuild theme.css.
  watch(
    [
      "./styles/**/*.scss",
      "!./styles/(footer|header).scss",
      "!./styles/sections/*.scss",
    ],
    compileSass.bind(this, "./styles/theme.scss")
  );

  // Watch these files separately and only update what is necessary.
  watch("./styles/footer.scss", compileSass.bind(this, "./styles/footer.scss"));
  watch("./styles/header.scss", compileSass.bind(this, "./styles/header.scss"));

  // Watch all files inside the styles folder (except for exclusions) and rebuild theme.css.
  watch(["./scripts/*.js"], compileJS.bind(this, "scripts/*.js"));

  // Initialize chokidar to watch SCSS files in the sections folder
  chokidar
    .watch("./styles/sections/*.scss", { ignored: /node_modules/ })
    .on("change", (filePath) => {
      compileSection(filePath); // Compile the changed file
    })
    .on("error", (error) => {
      console.error(`Watcher error: ${error}`);
    });
}

function compileJS(jsPath) {
  return src(jsPath)
    .pipe(sourcemaps.init())
    .pipe(concat("app.js"))
    .pipe(terser())
    .pipe(sourcemaps.write("."))
    .pipe(dest("assets"));
}

// Create a function
const compileThemeJS = compileJS.bind(this, "scripts/*.js");

exports.js = compileThemeJS;
exports.sass = compileThemeStyles;
exports.default = watchStyles;
