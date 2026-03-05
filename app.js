let ejs = require("ejs");
const fs = require("fs");
const jsDom = require("jsdom");
const path = require("path");
const { JSDOM } = jsDom;

//CREATE BUILD FILE
const createBundleFile = (data, dir, filename) => {
  // dir = dir || false

  // //CHECK IF THE BUILD DIRECTORY EXISTS
  // if(!fs.existsSync('build')){
  //     fs.mkdirSync('build')
  // }

  // //CHECK IF THE DIRECTORY EXISTS
  // if(dir && !fs.existsSync(`build/${dir}`)){
  //     fs.mkdirSync(`build/${dir}`)
  // }
  // //CREATE THE FILE
  // dir && fs.writeFileSync(`build${dir ? `/${dir}/` : '/'}${filename || "unknown.txt"}`, data || "")

  if (!fs.existsSync(`www/app/build`)) {
    fs.mkdirSync(`www/app/build`);
  }
  //CREATE THE FILE
  fs.writeFileSync(`www/app/build/${filename || "unknown.txt"}`, data || "");
};
const renderApp = () => {
  const config = JSON.parse(fs.readFileSync("./config.json", "utf-8"));
  const scriptsToBundle = [];

  const html = async (app) => {
    const options = { ...{} }; // the options are empty

    ejs.renderFile(
      "src/pages/index.ejs",
      { config, app },
      options,
      async function (err, str) {
        // str => Rendered HTML string
        if (err) throw err;

        let htmlTags = new JSDOM(str);
        const scripts = Array.from(
          htmlTags.window.document.querySelectorAll("script")
        );
        for (const script of scripts) {
          if (
            script.src != "" &&
            script.src != undefined &&
            !script.src.includes(".min") &&
            !script.src.includes("cordova")
          ) {
            scriptsToBundle.push(script.src);

            let key = script.src?.replace(".js", ".min.js");
            script.src = key;
          }
        }

        const scriptsToBundleStructureForWebpack = scriptsToBundle.reduce(
          (acc, curr) => {
            let lastIndex = curr.lastIndexOf("/");
            let key = curr.slice(lastIndex + 1).replace(".js", "");
            acc[key] = {
              import: `./src/${curr.slice(3).replace(/\\/g, "/")}`,
              filename: `../www/app/${curr
                .slice(3)
                .replace(/\\/g, "/")
                .replace(key + ".js", "")}[name].min.js`,
            };
            return acc;
          },
          {}
        );

        //CREATE JSoN FILE
        fs.writeFileSync(
          `${app}_scripts.json`,
          JSON.stringify(scriptsToBundleStructureForWebpack)
        );

        createBundleFile(htmlTags.serialize(), null, `${app}.html`);
      }
    );
  };
  html("main");
  html("lite");
};

renderApp();
