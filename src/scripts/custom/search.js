import Masonry from "masonry-layout";

// Reusable search function
window.handleTemplateSearch = async function(searchTerm, container, options = {}) {
    if (!searchTerm.trim()) {
        if (options.onEmpty) {
            options.onEmpty();
        }
        return;
    }

    // Show loading state
    container.innerHTML = `
        <div class="loading-state">
            <i class="mdi mdi-loading mdi-spin"></i>
            <p>Searching templates...</p>
        </div>`;

    try {
        const response = await fetch(`${env.app_url}/api/search?query=${encodeURIComponent(searchTerm)}&type=template`, {
            credentials: 'include',
        });
        const data = await response.json();
        
        if (!data.success || !data.templates?.length) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="mdi mdi-alert-circle-outline"></i>
                    <p>No templates found matching "${searchTerm}"</p>
                </div>`;
            return;
        }

        // If groupByCategory is true, group templates by category
        if (options.groupByCategory) {
            const templatesByCategory = data.templates.reduce((acc, template) => {
                if (!acc[template.category_id]) {
                    acc[template.category_id] = [];
                }
                acc[template.category_id].push(template);
                return acc;
            }, {});

            container.innerHTML = Object.entries(templatesByCategory)
                .map(([categoryId, templates]) => `
                    <div class="category-section" data-id="${categoryId}">
                        <div class="templates-grid">
                            ${templates.map(template => `
                                <div class="template" data-id="${template.id}">
                                    <img src="${env.app_url}/t/${template.shortURLCode}.json?view=true" 
                                         alt="${template.title || 'Template'}"/>
                                    <span>${template.title || 'Untitled'}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('');
        } else {
            // Regular template grid
            container.innerHTML = `
                <div class="templates-grid">
                    ${data.templates.map(template => `
                        <div class="template" data-id="${template.id}">
                            <img src="${env.app_url}/t/${template.shortURLCode}.json?view=true" 
                                 alt="${template.title || 'Template'}"/>
                            <span>${template.title || 'Untitled'}</span>
                        </div>
                    `).join('')}
                </div>`;
        }

        // Initialize Masonry for all grids (grouped or single)
        const grids = container.querySelectorAll('.templates-grid');
        grids.forEach(grid => {
            // Initialize Masonry
            // Check if Masonry is available
            if (typeof Masonry !== 'undefined') {
                const msnry = new Masonry(grid, {
                    itemSelector: ".template",
                    columnWidth: ".template",
                    gutter: 5,
                    percentPosition: true,
                    fitWidth: true,
                    transitionDuration: 0,
                    containerStyle: {
                        position: "relative",
                        height: "50px",
                        width: "100%",
                        textAlign: "center",
                    },
                });

                // Layout Masonry after each image loads
                const images = grid.querySelectorAll('img');
                images.forEach(img => {
                    img.addEventListener('load', () => {
                        msnry.layout();
                    });
                     // in case cached
                    if (img.complete) {
                        msnry.layout();
                    }
                });
                
                 // Also support standard imagesLoaded plugin if available (packaged with Masonry usually)
                if (typeof imagesLoaded !== 'undefined') {
                     imagesLoaded(grid).on('progress', function() {
                        msnry.layout();
                     });
                }
            }
        });

        // Add click handlers for templates
        document.querySelectorAll('.template').forEach(template => {
            template.addEventListener('click', () => {
                const templateId = template.dataset.id;
                const templateSrc = template.querySelector('img').src;
                if (window.templateClick) {
                    window.templateClick(null, { id: templateId, src: templateSrc });
                }
            });
        });

    } catch (error) {
        console.error('Error searching templates:', error);
        container.innerHTML = `
            <div class="error-state">
                <i class="mdi mdi-alert-circle-outline"></i>
                <p>Failed to search templates</p>
            </div>`;
    }
}; 