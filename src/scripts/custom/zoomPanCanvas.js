

(function() {
    let isPanningMode = false;
    const canvasContainer = document.querySelector('.canvas-container');

    // Helper: Constrain Viewport
    function checkBounds() {
        var vpt = canvas.viewportTransform;
        var zoom = canvas.getZoom();
        var w = canvas.getWidth();
        var h = canvas.getHeight();
        
        // Horizontal: vpt[4]
        if (vpt[4] >= 0) {
            vpt[4] = 0;
        } else if (vpt[4] < w - w * zoom) {
            vpt[4] = w - w * zoom;
        }

        // Vertical: vpt[5]
        if (vpt[5] >= 0) {
            vpt[5] = 0;
        } else if (vpt[5] < h - h * zoom) {
            vpt[5] = h - h * zoom;
        }

        canvas.setViewportTransform(vpt);
    }

    // Helper to sync container if needed (visual scaling)
    function updateCanvasContainerTransform(zoom) {
         canvasContainer.style.transform = `scale(${zoom})`;
         canvasContainer.style.transformOrigin = 'center'; 
    }


    // --- ZOOM LOGIC ---

    // Mouse Wheel Zoom
    canvas.on('mouse:wheel', function(opt) {
        var delta = opt.e.deltaY;
        var zoom = canvas.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 20) zoom = 20;
        if (zoom < 1) zoom = 1; // Min zoom restricted to design width (100%)
        if (zoom === 1 && isPanningMode) updatePanState(false);

        // Zoom to point
        canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
        opt.e.preventDefault();
        opt.e.stopPropagation();
        
        checkBounds(); // Enforce bounds
        if(typeof checkGuide === 'function') checkGuide();
        canvas.requestRenderAll();
        updateCanvasContainerTransform(zoom);
    });

    // Zoom Buttons
    window.zoomIn = function() {
        let zoom = canvas.getZoom();
        zoom *= 1.1; // Increase by 10%
        if (zoom > 20) zoom = 20;
        
        // Zoom to center
        canvas.zoomToPoint({ x: canvas.getWidth() / 2, y: canvas.getHeight() / 2 }, zoom);
        
        checkBounds(); // Enforce bounds
        if(typeof checkGuide === 'function') checkGuide();
        canvas.requestRenderAll();
        updateCanvasContainerTransform(zoom);
    };

    window.zoomOut = function() {
        let zoom = canvas.getZoom();
        zoom /= 1.1; // Decrease by 10%
        if (zoom < 1) zoom = 1;
        if (zoom === 1 && isPanningMode) updatePanState(false);

        // Zoom to center
        canvas.zoomToPoint({ x: canvas.getWidth() / 2, y: canvas.getHeight() / 2 }, zoom);
        
        checkBounds(); // Enforce bounds
        canvas.requestRenderAll();
        updateCanvasContainerTransform(zoom);
    };


    // --- PAN / LOCK LOGIC ---

    // Toggle Pan Mode
    // Helper: Update Pan State
    let allreadySelectableObjs = [];
    function updatePanState(active) {
        isPanningMode = active;
        const btn = document.getElementById('btn-pan-lock');
        
        if (isPanningMode) {
            // LOCK MODE (Active Pan)
            canvas.discardActiveObject(); 
            canvas.selection = false;
            canvas.defaultCursor = 'grab';
            canvas.forEachObject(function(o) {
                if(!o.selectable){
                    allreadySelectableObjs.push(o);
                }
                o.selectable = false;
            });
            if(btn) {
                btn.classList.add('active'); 
                // Update Icon only
                let icon = btn.querySelector('i');
                if(icon) icon.className = "mdi mdi-lock";
            }

        } else {
            // UNLOCK MODE (Edit)
            canvas.selection = false;
            canvas.defaultCursor = 'default';
            canvas.forEachObject(function(o) {
                if(allreadySelectableObjs.includes(o)) return;
                o.selectable = true;
            });
            if(btn) {
                btn.classList.remove('active');
                // Update Icon only
                let icon = btn.querySelector('i');
                if(icon) icon.className = "mdi mdi-lock-open-variant";
            }
            allreadySelectableObjs = [];
        }
        canvas.requestRenderAll();
    }

    // Toggle Pan Mode
    window.togglePanMode = function() {
        updatePanState(!isPanningMode);
    };

    // Helper: Get Pointer Coordinates (Mouse or Touch)
    function getPointer(evt) {
        if (evt.touches && evt.touches.length > 0) {
            return { x: evt.touches[0].clientX, y: evt.touches[0].clientY };
        } else if (evt.clientX !== undefined) {
             return { x: evt.clientX, y: evt.clientY };
        }
        return { x: 0, y: 0 };
    }

    // Panning Events
    // Panning Events
    let isInteraction = false;
    let isPanningAction = false;
    let lastPosX;
    let lastPosY;

    canvas.on('mouse:down', function(opt) {
        if (isPanningMode) {
            var evt = opt.e;
            var pointer = getPointer(evt);
            
            isInteraction = true;
            isPanningAction = false;
            
            canvas.selection = false;
            lastPosX = pointer.x;
            lastPosY = pointer.y;
            canvas.defaultCursor = 'grabbing';
        }
    });

    canvas.on('mouse:move', function(opt) {
        if (isInteraction && isPanningMode) {
            var pointer = getPointer(opt.e);
            
            // Check threshold to detect intentional drag
            if (!isPanningAction) {
                if (Math.abs(pointer.x - lastPosX) > 5 || Math.abs(pointer.y - lastPosY) > 5) {
                    isPanningAction = true;
                }
            }

            if (isPanningAction) {
                var vpt = canvas.viewportTransform;
                vpt[4] += pointer.x - lastPosX;
                vpt[5] += pointer.y - lastPosY;
                
                checkBounds(); 
                canvas.requestRenderAll();
                
                lastPosX = pointer.x;
                lastPosY = pointer.y;
            }
        }
    });

    canvas.on('mouse:up', function(opt) {
        if(isPanningMode) {
            // If we didn't pan (click), check for object
            if (isInteraction && !isPanningAction) {
                var target = canvas.findTarget(opt.e, false);
                if (target) {
                    updatePanState(false); // Disable Pan Mode
                    canvas.setActiveObject(target);
                    canvas.requestRenderAll();
                }
            }

            canvas.setViewportTransform(canvas.viewportTransform);
            isInteraction = false;
            isPanningAction = false;
            canvas.defaultCursor = 'grab';
        }
    });

    // Helper: Reset Zoom for Saving
    window.resetZoom = function() {
        if (!window.lastZoomState) {
             window.lastZoomState = {
                zoom: canvas.getZoom(),
                vpt: [...canvas.viewportTransform] // Clone array
            };
        }
        
        canvas.setZoom(1);
        canvas.setViewportTransform([1, 0, 0, 1, 0, 0]); // Reset viewport to default
        
        // Reset container transform
        updateCanvasContainerTransform(1);
        canvas.requestRenderAll();
    };

    // Helper: Restore Zoom after Saving
    window.restoreZoom = function() {
        if (window.lastZoomState) {
            canvas.setZoom(window.lastZoomState.zoom);
            canvas.setViewportTransform(window.lastZoomState.vpt);
            
            updateCanvasContainerTransform(window.lastZoomState.zoom);
            canvas.requestRenderAll();
            
            window.lastZoomState = null;
        }
    };

    // Guide Agent
    function checkGuide() {
        const today = new Date().toDateString();
        const key = 'inHoto_pan_guide_daily';
        
        let tracking = { date: today, count: 0 };
        try {
            const stored = JSON.parse(localStorage.getItem(key));
            if (stored && stored.date === today) {
                tracking = stored;
            }
        } catch(e) {}

        if (tracking.count >= 2) return;
        
        const zoom = canvas.getZoom();
        if (zoom > 1.3) { 
            tracking.count++;
            localStorage.setItem(key, JSON.stringify(tracking));
            showGuideTooltip();
        }
    }

    function showGuideTooltip() {
        const btn = document.getElementById('btn-pan-lock');
        const msg = document.createElement('div');
        msg.innerHTML = 'Tip: Toggle the <i class="mdi mdi-lock-open-variant"></i> icon to pan!';
        msg.style.cssText = 'position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%); background: #333; color: #fff; padding: 10px 20px; border-radius: 20px; z-index: 10000; font-size: 14px; text-align: center; box-shadow: 0 4px 10px rgba(0,0,0,0.5); pointer-events: none; transition: opacity 0.5s;';
        
        document.body.appendChild(msg);
        
        // Highlight button
        if(btn) {
            btn.style.transition = 'box-shadow 0.3s';
            btn.style.boxShadow = '0 0 10px #ff4444';
        }

        setTimeout(() => {
            msg.style.opacity = '0';
            setTimeout(() => msg.remove(), 500);
            if(btn) btn.style.boxShadow = '';
        }, 5000);
    }

})();

