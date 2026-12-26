import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createScene({ container = document.body, onFrame = () => {} } = {}) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x202030);

    const camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );
    camera.position.set(0, 3, -6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(5, 10, 5);
    scene.add(sun);

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.MeshStandardMaterial({ color: 0x444455 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const grid = new THREE.GridHelper(20, 20);
    grid.position.y = 0.01;
    scene.add(grid);

    const controls = new OrbitControls(camera, renderer.domElement);
    const timer = new THREE.Timer();
    let animationFrameId;

    function resize() {
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    function animate(timestamp) {
        animationFrameId = requestAnimationFrame(animate);
        timer.update(timestamp);

        onFrame(timer.getDelta());
        controls.update();
        renderer.render(scene, camera);
    }

    function addRobotView(robotView) {
        scene.add(robotView.object);
    }

    function dispose() {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('resize', resize);
        controls.dispose();
        renderer.dispose();
        renderer.domElement.remove();
    }

    window.addEventListener('resize', resize);
    animationFrameId = requestAnimationFrame(animate);

    return {
        scene,
        camera,
        renderer,
        addRobotView,
        dispose
    };
}
