"use strict";
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { HalftoneShader } from 'three/addons/shaders/HalftoneShader.js';
import { eyeShader } from '/shaders/eyeShader.js';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const cones = [];
generateCones(1000);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(1280, 720);
document.body.appendChild(renderer.domElement);

let geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
geometry = new THREE.ConeGeometry(5, 8, 16);
const cone = new THREE.Mesh(geometry, material);
scene.add(cube);
scene.add(cone);

cone.position.z = -10;
cone.position.x = 3;

camera.position.z = 5;


const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
const eyePass = new ShaderPass(HalftoneShader);
eyePass.uniforms.shape.value = 4;
eyePass.uniforms.radius.value = 4;
// eyePass.uniforms.cones.value = cones;
composer.addPass(renderPass);
composer.addPass(eyePass);

function animate(time) {

    cube.rotation.x = time / 2000;
    composer.render();
}
renderer.setAnimationLoop(animate);

function generateCones(amount) {
    for (let i = 0; i < amount; i++) {
        cones.push((Math.random() * (2.0 + 2.0) - 2.0), (Math.random() * (1.0 + 1.0) - 1.0));
    }
}


// main();



// //
// // start here
// //
// function main() {
//     const canvas = document.querySelector("#glcanvas");
//     // Initialize the GL context
//     const gl = canvas.getContext("webgl");

//     // Only continue if WebGL is available and working
//     if (gl === null) {
//         alert(
//             "Unable to initialize WebGL. Your browser or machine may not support it.",
//         );
//         return;
//     }

//     // Set clear color to black, fully opaque
//     gl.clearColor(0.0, 0.0, 0.0, 1.0);
//     // Clear the color buffer with specified clear color
//     gl.clear(gl.COLOR_BUFFER_BIT);
// }

// function initializeShader(gl, vsSource, fsSource) {
//     const vertexShader = loadShader(gl, gl.VERTEX_SHADER, vsSource);
//     const fragmentShader = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);
// }