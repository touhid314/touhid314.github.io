// Three.js is now loaded globally via script tag in index.html

// Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

const container = document.getElementById('canvas-container');
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Optimize for high DPI
container.appendChild(renderer.domElement);

// Camera Position
camera.position.z = 30;

// Particles (Nodes)
const particleCount = 200; // Increased count
const particles = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const velocities = [];

for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 100; // x
    positions[i * 3 + 1] = (Math.random() - 0.5) * 100; // y
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;  // z (Increased depth)

    velocities.push({
        x: (Math.random() - 0.5) * 0.05,
        y: (Math.random() - 0.5) * 0.05,
        z: (Math.random() - 0.5) * 0.05
    });
}

particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Material for Particles
const particleMaterial = new THREE.PointsMaterial({
    color: 0x171717, // Dark Gray/Black
    size: 0.8, // Increased size
    transparent: true,
    opacity: 0.6
});

const particleSystem = new THREE.Points(particles, particleMaterial);
scene.add(particleSystem);

// Lines (Connections)
const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x525252, // Gray
    transparent: true,
    opacity: 0.1
});

const linesGeometry = new THREE.BufferGeometry();
const lines = new THREE.LineSegments(linesGeometry, lineMaterial);
scene.add(lines);

// Mouse Interaction
const mouse = new THREE.Vector2();
const target = new THREE.Vector2();
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX - windowHalfX);
    mouse.y = (event.clientY - windowHalfY);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    // Update Particles
    const positions = particleSystem.geometry.attributes.position.array;

    // Gentle rotation based on mouse
    target.x = mouse.x * 0.002; // Increased sensitivity
    target.y = mouse.y * 0.002;

    particleSystem.rotation.y += 0.08 * (target.x - particleSystem.rotation.y); // Faster response
    particleSystem.rotation.x += 0.08 * (target.y - particleSystem.rotation.x);

    // Move particles
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += velocities[i].x;
        positions[i * 3 + 1] += velocities[i].y;
        positions[i * 3 + 2] += velocities[i].z;

        // Boundary check (bounce back)
        if (positions[i * 3] > 50 || positions[i * 3] < -50) velocities[i].x *= -1;
        if (positions[i * 3 + 1] > 50 || positions[i * 3 + 1] < -50) velocities[i].y *= -1;
        if (positions[i * 3 + 2] > 25 || positions[i * 3 + 2] < -25) velocities[i].z *= -1;
    }

    particleSystem.geometry.attributes.position.needsUpdate = true;

    // Update Lines (Connect close particles)
    updateLines();

    renderer.render(scene, camera);
}

function updateLines() {
    const positions = particleSystem.geometry.attributes.position.array;
    const linePositions = [];

    // Brute force distance check (okay for 100 particles)
    for (let i = 0; i < particleCount; i++) {
        const x1 = positions[i * 3];
        const y1 = positions[i * 3 + 1];
        const z1 = positions[i * 3 + 2];

        for (let j = i + 1; j < particleCount; j++) {
            const x2 = positions[j * 3];
            const y2 = positions[j * 3 + 1];
            const z2 = positions[j * 3 + 2];

            const dist = Math.sqrt(
                Math.pow(x1 - x2, 2) +
                Math.pow(y1 - y2, 2) +
                Math.pow(z1 - z2, 2)
            );

            if (dist < 15) { // Connection threshold
                linePositions.push(x1, y1, z1);
                linePositions.push(x2, y2, z2);
            }
        }
    }

    lines.geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(linePositions, 3)
    );
}

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
