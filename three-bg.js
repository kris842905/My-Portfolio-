/* ==========================================================================
   THREE.JS INTERACTIVE 3D WEBGL BACKGROUND
   ========================================================================== */

let scene, camera, renderer;
let particleSystem;
let floatingElements = [];
let targetMouseX = 0;
let targetMouseY = 0;
let currentMouseX = 0;
let currentMouseY = 0;
let scrollProgress = 0;

// Device check
const isMobile = window.innerWidth <= 768;

function initThree() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // 1. Create Scene & Camera
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030308, 0.0035);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 80;

    // 2. Create Renderer
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    // 3. Create Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x00f2fe, 2, 120);
    pointLight1.position.set(20, 20, 20);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xb224ef, 1.8, 120);
    pointLight2.position.set(-20, -20, 20);
    scene.add(pointLight2);

    // 4. Generate Particle Systems
    createParticles();

    // 5. Generate Floating 3D Elements
    if (!isMobile) {
        createFloatingShapes();
    }

    // 6. Bind Event Listeners
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);
    window.addEventListener('scroll', onWindowScroll);

    // 7. Start Animation Loop
    animate();
}

// Generates glowing particle textures dynamically without external image dependency
function createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    
    // Radial gradient glow
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(0, 242, 254, 0.7)');
    gradient.addColorStop(0.7, 'rgba(178, 36, 239, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 16, 16);
    
    return new THREE.CanvasTexture(canvas);
}

function createParticles() {
    const particleCount = isMobile ? 350 : 1200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const speeds = [];

    for (let i = 0; i < particleCount * 3; i += 3) {
        // Distribute in a spherical cloud
        const r = 80 + Math.random() * 100;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);

        positions[i] = r * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = r * Math.cos(phi);

        // Store speed metrics (x, y, z speed ratios)
        speeds.push({
            x: (Math.random() - 0.5) * 0.05,
            y: (Math.random() - 0.5) * 0.05,
            z: (Math.random() - 0.5) * 0.05
        });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        size: isMobile ? 1.5 : 2.5,
        map: createParticleTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    particleSystem = new THREE.Points(geometry, material);
    particleSystem.userData.speeds = speeds;
    scene.add(particleSystem);
}

function createFloatingShapes() {
    // Shape 1: Wireframe Torus Knot
    const geomTorus = new THREE.TorusKnotGeometry(8, 2.5, 64, 8);
    const matTorus = new THREE.MeshBasicMaterial({
        color: 0x00f2fe,
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });
    const torus = new THREE.Mesh(geomTorus, matTorus);
    torus.position.set(30, 10, -10);
    scene.add(torus);
    floatingElements.push({
        mesh: torus,
        rotSpeedX: 0.003,
        rotSpeedY: 0.005,
        baseY: 10,
        floatFreq: 0.001,
        amp: 6
    });

    // Shape 2: Wireframe Dodecahedron
    const geomDodeca = new THREE.DodecahedronGeometry(12, 1);
    const matDodeca = new THREE.MeshBasicMaterial({
        color: 0xb224ef,
        wireframe: true,
        transparent: true,
        opacity: 0.12
    });
    const dodeca = new THREE.Mesh(geomDodeca, matDodeca);
    dodeca.position.set(-35, -20, -15);
    scene.add(dodeca);
    floatingElements.push({
        mesh: dodeca,
        rotSpeedX: -0.002,
        rotSpeedY: 0.004,
        baseY: -20,
        floatFreq: 0.0015,
        amp: 8
    });
}

function onMouseMove(event) {
    // Normalize coordinates -1 to 1
    targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onWindowScroll() {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
        scrollProgress = window.scrollY / totalHeight;
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate(time) {
    requestAnimationFrame(animate);

    // 1. Smooth mouse interpolation for lag-free cursor lag inertia
    currentMouseX += (targetMouseX - currentMouseX) * 0.05;
    currentMouseY += (targetMouseY - currentMouseY) * 0.05;

    // 2. Rotate Particle Nebulae
    if (particleSystem) {
        // Slow constant rotations
        particleSystem.rotation.y = time * 0.00004 + currentMouseX * 0.08;
        particleSystem.rotation.x = time * 0.00002 + currentMouseY * 0.08;
        
        // Scroll camera reaction
        camera.position.y = -scrollProgress * 60;
        camera.position.x = currentMouseX * 10;
        camera.lookAt(0, -scrollProgress * 60, 0);

        // Slow particle drift animation
        const positions = particleSystem.geometry.attributes.position.array;
        const speeds = particleSystem.userData.speeds;
        for (let i = 0; i < speeds.length; i++) {
            positions[i * 3] += speeds[i].x * 0.3;
            positions[i * 3 + 1] += speeds[i].y * 0.3;
            positions[i * 3 + 2] += speeds[i].z * 0.3;

            // Constrain particles within boundaries
            const limit = 160;
            if (Math.abs(positions[i * 3]) > limit) positions[i * 3] = -positions[i * 3];
            if (Math.abs(positions[i * 3 + 1]) > limit) positions[i * 3 + 1] = -positions[i * 3 + 1];
            if (Math.abs(positions[i * 3 + 2]) > limit) positions[i * 3 + 2] = -positions[i * 3 + 2];
        }
        particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    // 3. Animate 3D Floating wireframes
    floatingElements.forEach(element => {
        element.mesh.rotation.x += element.rotSpeedX;
        element.mesh.rotation.y += element.rotSpeedY;
        
        // Harmonic levitation
        const wave = Math.sin(time * element.floatFreq);
        element.mesh.position.y = element.baseY + wave * element.amp;
        
        // Subtle reaction to mouse
        element.mesh.position.x += (currentMouseX * 3 - (element.mesh.position.x - (element.mesh.position.x > 0 ? 30 : -35))) * 0.02;
    });

    renderer.render(scene, camera);
}

// Initialize on DOM load
window.addEventListener('DOMContentLoaded', initThree);
