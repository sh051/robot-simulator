import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createScene(){
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x202030);
    
    const camera = new THREE.PerspectiveCamera(
        75, //field of view in degrees
        window.innerWidth / window.innerHeight, //aspect ratio
        0.1, //nearest distance it can see
        100 //farthest distance it can see
    );
    camera.position.set(0, 3, -6)
    camera.lookAt(0,0,0);

    const renderer = new THREE.WebGLRenderer({ antialias: true});
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(5, 10, 5);
    scene.add(sun);

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.MeshStandardMaterial({ color:0x444455 })
    );
    floor.rotation.x = -Math.PI/2;
    scene.add(floor);

    const grid = new THREE.GridHelper(20,20);
    grid.position.y = 0.01;
    scene.add(grid);

    const box = new THREE.Mesh(
        new THREE.BoxGeometry(1,0.2,2),
        new THREE.MeshBasicMaterial( {color: 0x00ff88} )
    );

    scene.add(box);

    const controls = new OrbitControls(camera, renderer.domElement);
    function animate(){
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate()

    return { scene, camera, renderer, box };

}