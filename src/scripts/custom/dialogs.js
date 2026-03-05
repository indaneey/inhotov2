const alert = (message, callBack, title, buttonName) => {
  console.log("Custom alert");
  //BROWSER ALERT
  if (typeof cordova === "undefined") {
    return window.alert(message);
  }

  //Cordova ALERT
  const options = {
    title: title || "Alert",
    message: message,
    buttonName: buttonName || "OK",
  };
  callBack =
    typeof callBack === "function"
      ? callBack
      : (e) => {
          console.log("Alert closed");
        };
  navigator.notification.alert(
    options.message,
    callBack,
    options.title,
    options.buttonName
  );
};

const confirm = async (message, callBack, title, buttonLabels) => {
  console.log("Custom confirm");
  //BROWSER CONFIRM
  if (typeof cordova === "undefined") {
    return window.confirm(message);
  }

  let confirmAsync = (message, title, buttonLabels) => {
    return new Promise((resolve, reject) => {
      window.navigator.notification.confirm(
        message,
        (buttonIndex) => {
          if (buttonIndex === 1) {
            resolve(true);
          } else {
            resolve(false);
          }
        },
        title,
        buttonLabels
      );
    });
  };

  //Cordova CONFIRM
  const options = {
    title: title || "Confirm",
    message: message,
    buttonLabels: buttonLabels || ["OK", "Cancel"],
  };
  callBack =
    typeof callBack === "function"
      ? callBack
      : (buttonIndex) => {
          console.log("Confirm closed");

          if (buttonIndex === 1) {
            console.log("OK");
            //RETURN TRUE TO THE ASYNC FUNCTION
            return true;
          } else {
            console.log("Cancel");
            //RETURN FALSE TO THE ASYNC FUNCTION
            return false;
          }
        };
  return confirmAsync(options.message, options.title, options.buttonLabels);
};

const prompt = async (message, callBack, title, buttonLabels, defaultText) => {
  console.log("Custom prompt");
  //BROWSER PROMPT
  if (typeof cordova === "undefined") {
    // return window.prompt(message, defaultText)
    let input = window.prompt(message, defaultText);
    if (input) {
      return { input1: input };
    }
    return;
  }

  let promptAsync = (message, title, buttonLabels, defaultText) => {
    return new Promise((resolve, reject) => {
      const options = {
        title: title || "Prompt",
        message: message,
        buttonLabels: buttonLabels || ["OK", "Cancel"],
        defaultText: defaultText || "",
      };
      navigator.notification.prompt(
        options.message,
        (result) => {
          resolve(result);
        },
        options.title,
        options.buttonLabels,
        options.defaultText
      );
    });
  };

  //Cordova PROMPT
  const options = {
    title: title || "Prompt",
    message: message,
    buttonLabels: buttonLabels || ["OK", "Cancel"],
    defaultText: defaultText || "",
  };
  callBack =
    typeof callBack === "function"
      ? callBack
      : (e) => {
          console.log(e, "e");
          console.log("Prompt closed");
        };
  return promptAsync(
    options.message,
    options.title,
    options.buttonLabels,
    options.defaultText
  );
};

const beep = (times) => {
  console.log("Custom beep");
  //BROWSER BEEP
  if (typeof cordova === "undefined") {
    return window.alert("Beep");
  }

  //Cordova BEEP
  navigator.notification.beep(times);
};

const toast = (message, show) => {
  if (typeof cordova === "undefined") {
    return window.alert(message);
  }
  window.plugins.toast.showLongBottom(message);
};

export { alert, confirm, prompt, beep, toast };
