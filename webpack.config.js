var path = require("path");
var fs = require("fs");

let count = 0;
let scriptToMinified = {};
function fromDir(startPath, filter) {
  //console.log('Starting from dir '+startPath+'/');

  if (!fs.existsSync(startPath)) {
    console.log("no dir ", startPath);
    return;
  }

  var files = fs.readdirSync(startPath);
  for (var i = 0; i < files.length; i++) {
    var filename = path.join(startPath, files[i]);
    var stat = fs.lstatSync(filename);
    if (stat.isDirectory()) {
      fromDir(filename, filter); //recurse
    } else if (
      filename.endsWith(filter) &&
      !filename.includes(".min") &&
      !filename.includes("libs") &&
      !filename.includes("ext") &&
      !filename.includes("pages")
    ) {
      console.log("-- found: ", filename);
      count++;

      let lastIndex = filename.lastIndexOf("\\");
      let key = filename.slice(lastIndex + 1).replace(".js", "");

      console.log(lastIndex, key);

      scriptToMinified[key] = {
        import: `./${filename.replace(/\\/g, "/")}`,
        filename: `../${filename
          .replace(/\\/g, "/")
          .replace(key + ".js", "")}[name].min.js`,
      };
    }
  }
}

fromDir("./public_assets", ".js");
console.log(count);
console.log(scriptToMinified);

module.exports = {
  // entry: './static/editor_app/app.js',
  entry: {
    // clients: { import:  './public_assets/js/clients.js', filename: '../public_assets/js/[name].min.js' },
    // taxes: { import: './public_assets/js/taxes.js', filename: '../public_assets/js/[name].min.js' },
    ...scriptToMinified,
    ...JSON.parse(fs.readFileSync("./main_scripts.json", "utf-8")),
  },
  // output: {
  //     path: __dirname + '/static/editor_app/js/dist',
  //     filename: 'build.js'
  // },
  module: {
    rules: [
      //  {test: /\.css$/, loader: 'style-loader!css-loader'},
    ],
  },
  mode: "production",
};
