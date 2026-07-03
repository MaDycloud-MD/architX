const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');
const frameCount = 240;
const images = [];
let currentFrameIndex = 1;
const loadedImages = {};

// Setup canvas dimensions
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    renderFrame(currentFrameIndex);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Initialize sizing immediately

// Preload all frames
for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    const frameIndex = i.toString().padStart(3, '0');
    // Assuming images are named ezgif-frame-001.jpg through ezgif-frame-240.jpg
    img.src = `ezgif-frame-${frameIndex}.jpg`;
    img.onload = () => {
        loadedImages[i] = true;
        // Render first frame immediately once loaded to avoid blank screen
        if (i === 1 && currentFrameIndex === 1) {
            renderFrame(1);
        }
    };
    images.push(img);
}

// Draw image covering the canvas (mimics object-fit: cover)
function drawImageCover(ctx, img) {
    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;
    
    // Default image dimensions fallback
    const imgWidth = img.width || canvasWidth; 
    const imgHeight = img.height || canvasHeight;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        // Canvas is wider than the image proportionally
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
        offsetX = 0;
        offsetY = (canvasHeight - drawHeight) / 2;
    } else {
        // Canvas is taller than the image proportionally
        drawWidth = canvasHeight * imgRatio;
        drawHeight = canvasHeight;
        offsetX = (canvasWidth - drawWidth) / 2;
        offsetY = 0;
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Render specific frame
function renderFrame(index) {
    if (images[index - 1] && loadedImages[index]) {
        drawImageCover(ctx, images[index - 1]);
    }
}

// Handle scroll and map to frame
window.addEventListener('scroll', () => {
    // Current scroll position
    const scrollTop = document.documentElement.scrollTop;
    
    // The scrollable distance is the total height minus the viewport height
    const maxScrollTop = document.documentElement.scrollHeight - window.innerHeight;
    
    // Calculate the percentage of scroll completion
    const scrollFraction = scrollTop / maxScrollTop;
    
    // Map the scroll percentage to a frame index
    let frameIndex = Math.floor(scrollFraction * (frameCount - 1)) + 1;
    
    // Clamp the index between 1 and the total number of frames
    if (frameIndex < 1) frameIndex = 1;
    if (frameIndex > frameCount) frameIndex = frameCount;
    
    if (frameIndex !== currentFrameIndex) {
        currentFrameIndex = frameIndex;
        // Sync drawing with the browser's refresh rate for a buttery smooth animation
        requestAnimationFrame(() => renderFrame(currentFrameIndex));
    }
});
