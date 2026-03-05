(async () => {
  //VIBRATE ON OBJECT SELECTED
  canvas.on("mouse:down:before", function (event) {
    const target = event.target;
    if (target && target.selectable) {
      if ("vibrate" in navigator) {
        // console.log('Vibration is supported');
        // Vibration is supported
        navigator.vibrate(100, 0.3);
      }
    }
  });
})();
