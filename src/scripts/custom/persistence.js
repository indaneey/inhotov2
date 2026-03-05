const { confirm, toast } = require("./dialogs");

/**
 * EditorPersistence
 * Production-ready state persistence for Fabric.js in a Cordova environment.
 */
class EditorPersistence {
    constructor(canvas) {
        this.canvas = canvas;
        this.dbName = 'EditorStore';
        this.storeName = 'snapshots';
        this.saveTimeout = null;
        this.isRestoring = false;
        this.SNAPSHOT_PROPS = [
            "lockMovementX",
            "lockMovementY",
            "lockRotation",
            "lockScalingX",
            "lockScalingY",
            "lockUniScaling",
            "selectable",
            "perPixelTargetFind",
            "allowTouchScrolling",
            "clipData",
            "fromSVG",
            "maxTextChars",
            "isEditable",
            "svgItems",
        ];
        
        this.initDB();
        this.setupListeners();
    }

    initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, 1);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName);
                }
            };
            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };
            request.onerror = (e) => reject(e.target.error);
        });
    }

    setupListeners() {
        // Fabric events for auto-save
        this.canvas.on({
            'object:modified': () => this.autoSave(),
            'object:added': () => this.autoSave(),
            'object:removed': () => this.autoSave(),
            'path:created': () => this.autoSave()
        });

        // Cordova lifecycle
        document.addEventListener('pause', () => this.saveImmediate(), false);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') this.saveImmediate();
        });
    }

    autoSave() {
        if (this.isRestoring) return;
        if (this.saveTimeout) clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => this.saveImmediate(), 2000);
    }

    async saveImmediate() {
        if (this.isRestoring || !this.db) return;

        await window.save_image_file(
                `persistence_${Date.now()}`,
                ".json",
                async (templatesData) => {
                    if (!templatesData) return;
                    const snapshot = {
                        timestamp: Date.now(),
                        templateId: window.activeTemplate || null,
                        originalWidth: this.canvas.originalWidth || this.canvas.getWidth(),
                        originalHeight: this.canvas.originalHeight || this.canvas.getHeight(),
                        viewport: {
                            zoom: this.canvas.getZoom(),
                            transform: [...this.canvas.viewportTransform]
                        },
                        license: window.currentTemplate?.license || null,
                        canvas: templatesData
                    };

                    try {
                        const tx = this.db.transaction(this.storeName, 'readwrite');
                        tx.objectStore(this.storeName).put(snapshot, 'active_session');
                        
                        localStorage.setItem('editor_last_save', snapshot.timestamp.toString());
                        console.log("Editor state persisted successfully.");
                    } catch (err) {
                        console.error("Failed to persist editor state:", err);
                    }
                },
                true
            )
    }

    async restoreSession() {
        if (!this.db) await this.initDB();
        
        return new Promise(async (resolve, reject) => {
            const tx = this.db.transaction(this.storeName, 'readonly');
            const request = tx.objectStore(this.storeName).get('active_session');

            request.onsuccess = async (e) => {
                const snapshot = e.target.result;
                if (!snapshot) {
                    return resolve(false);
                }

                if(snapshot.canvas?.objects?.length === 0) {
                    return resolve(false);
                }

                 //CONFIRM TO RESTORE
            const confirmRestore = await confirm("Do you want to restore the previous session?");
            if (!confirmRestore) return resolve(false);

                this.isRestoring = true;
                
                try {
                    console.log("Restoring editor session from", new Date(snapshot.timestamp).toLocaleTimeString());
                    
                    const width = snapshot.originalWidth || (snapshot.canvas && snapshot.canvas.width);
                    const height = snapshot.originalHeight || (snapshot.canvas && snapshot.canvas.height);

                    if (!width || !height) {
                        this.isRestoring = false;
                        return resolve(false);
                    }

                    // Use the project's standard project creation flow
                    window.toCreateCanvasDimension(
                        this.canvas,
                        Number(width),
                        Number(height),
                        (result) => {
                            if (result.success) {
                                // Add objects to canvas via standard enliven flow
                                window.enlivenObjectsToCanvas(this.canvas, snapshot.canvas.objects, snapshot.canvas);

                                // Restore viewport after a short delay to ensure objects are processed
                                setTimeout(() => {
                                    // Restore active template ID
                                    if (snapshot.templateId) {
                                        window.activeTemplate = snapshot.templateId;
                                    }

                                    //SET CURRENT TEMPLATE FOR WATERMARK
                                    window.setCurrentTemplateForWatermark({...snapshot, id: snapshot.templateId});
                                    window.currentTemplate = {...snapshot, id: snapshot.templateId};

                                    
                                    this.canvas.requestRenderAll();
                                    
                                    // UI Cleanup: Hide all pages to show the editor
                                    if (window.AppNavigation && window.AppNavigation.hideAllPages) {
                                        window.AppNavigation.hideAllPages();
                                    }

                                    this.isRestoring = false;
                                    resolve(true);
                                    if (typeof toast !== 'undefined') {
                                        toast("Project restored successfully.");
                                    }
                                }, 500);
                            } else {
                                this.isRestoring = false;
                                resolve(false);
                            }
                        }
                    );
                } catch (err) {
                    this.isRestoring = false;
                    console.error("Restoration failed:", err);
                    reject(err);
                }
            };
            request.onerror = (e) => {
                reject(e.target.error);
            };
        });
    }

    clearSession() {
        if (!this.db) return;
        try {
            const tx = this.db.transaction(this.storeName, 'readwrite');
            tx.objectStore(this.storeName).delete('active_session');
            localStorage.removeItem('editor_last_save');
            console.log("Editor persistence session cleared.");
        } catch (err) {
            console.error("Failed to clear editor session:", err);
        }
    }
}

window.EditorPersistence = EditorPersistence;
