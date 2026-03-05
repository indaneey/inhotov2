///SENTRY
document.addEventListener("deviceready", () => {
  var Sentry = cordova.require("sentry-cordova.Sentry");
  Sentry.init({
    dsn: "https://a45aa4a6d73146998d326781fcd0f2fe@o4510510197047296.ingest.us.sentry.io/4510510202552320",
  });
});
