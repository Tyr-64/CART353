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
let animating = true;
const video = document.createElement("video");
video.setAttribute("width", "1280");
video.setAttribute("height", "720");
video.src = "/media/home.mp4";
video.loop = true;
video.play();
const cellsVid = video;
const cellsTexture = new THREE.VideoTexture(cellsVid);

console.log(cellsTexture);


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
const eyePass = new ShaderPass({
    uniforms: {
        'tDiffuse': { value: null },
        'opacity': { value: 1.0 },
        'resolution': { value: [1280, 720] },
        'cellTex': { value: cellsTexture },
        'iTime': { value: 0.0 }

    },
    vertexShader: `

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
    fragmentShader: `
    #define BlendOverlayf(base, blend) 	(base < 0.5 ? (2.0 * base * blend) : (1.0 - 2.0 * (1.0 - base) * (1.0 - blend)))
    #define BlendOverlay(base, blend) 		Blend(base, blend, BlendOverlayf)
    #define Blend(base, blend, funcf) 		vec3(funcf(base.r, blend.r), funcf(base.g, blend.g), funcf(base.b, blend.b))
    #define BlendDarken				BlendDarkenf
    #define BlendDarkenf(base, blend) 		min(blend, base)

    uniform sampler2D tDiffuse;

    uniform sampler2D cellTex;

    uniform vec2 resolution;
    
    uniform float iTime;

    float hash1(float n) { return fract(sin(n) * 43758.5453); }
    vec2  hash2(vec2  p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }

// The parameter w controls the smoothness
vec4 voronoi(in vec2 x, float scale, vec2 colorset, sampler2D tex) {
    vec2 n = floor(x);
    vec2 f = fract(x);

	vec4 m = vec4(8.0, 0.0, 0.0, 0.0);
        for (int j = -1; j <= 1; j++ )
        for (int i = -1; i <= 1; i++ )
{
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash2(vec2((n.x + g.x + iTime + colorset.x), (n.y + g.y + iTime + colorset.y)));
        vec2 offset = (n + g);
    //float colRan = hash1(iTime + o.x + o.y);

    // animate
    o = 0.5 + 0.5 * sin(0. + 6.2831 * o);

        // distance to cell		
		float d = length(g - f + o);

        // cell color
		vec3 Startcol = texture(tex, vec2((offset.x/scale) / 1.78, (offset.y/scale))).rgb;
        vec3 col;
        //Startcol = (col * step(1., colorset.x)) + (Startcol * step(colorset.x, 1.));
        
    col.g = clamp((step(.66, colorset.x) + step(1., colorset.x)), 0., 1.) * Startcol.g;
    col.r = clamp((step(colorset.x, .66) * step(.33, colorset.x) + step(1., colorset.x)), 0., 1.) * Startcol.r;
    col.b = clamp((step(colorset.x, .33) + step(1., colorset.x)), 0., 1.) * Startcol.b;
        // in linear space
        //col = col*col;

        // smooth min for colors and distances		
		float h = smoothstep(-1.0, 1.0, (m.x - d) / .2);
    m.x = mix(m.x, d, h) - h * (1.0 - h) * .4 / (1.0 + 3.0 * .01); // distance
    m.yzw = mix(m.yzw, col, h) - h * (1.0 - h) * .2 / (1.0 + 3.0 * 0.1); // color
}

return m;
}

vec3 grey (vec3 colorIn){
    vec3 greyScale = vec3((colorIn.r + colorIn.g + colorIn.b) / 3.);
    //vec3 greyScale = colorIn;
    return greyScale;
}

vec3 contrast (vec3 adjust, float contrast){
    adjust.rgb = ((adjust.rgb - 0.5) * max(contrast, 0.)) + 0.5;
    return adjust;
}

void main()
{
    vec2  p = gl_FragCoord.xy / resolution.y;
    vec2 spot = (2.0 * gl_FragCoord.xy - resolution.xy) / min(resolution.x, resolution.y);
    float c = 0.5 * resolution.x / resolution.y;
    float baseScale = 15. * length(spot) - 3.;
    float scale = step(baseScale, 8.) * 30. + 14.;
    scale = scale + step(baseScale, 5.) * 80.;
    scale = scale + step(baseScale, 3.) * 120.;
	
    vec4 vg = voronoi(scale * p, scale, vec2(0.70, 0.), cellTex);
    vec4 vr = voronoi(scale * p, scale, vec2(0.50, 12.), cellTex);
    vec4 vb = voronoi(scale * p, scale, vec2(.20, 22.), cellTex);
    vec4 vRods = voronoi(80. * p, 80., vec2(2., 25.), cellTex);

    // gamma
    vec3 colg = sqrt(vg.yzw) * 1.0 - 0.8 * vg.x * step(p.y, 1.);
    vec3 colr = sqrt(vr.yzw) * 1.0 - 0.8 * vr.x * step(p.y, 1.);
    vec3 colb = sqrt(vb.yzw) * 1.0 - 0.8 * vb.x * step(p.y, 1.);
    vec3 colRods = grey(sqrt(vRods.yzw) * 1.0 - 0.8 * vRods.x * step(p.y, 1.));
    //colRods = vec3((colRods.r * smoothstep(0., .7, colRods.r)), (colRods.g * smoothstep(0., .7, colRods.g)), (colRods.b * smoothstep(0., .7, colRods.b)));
    //vec3 colr = sqrt(vr.yzw);

    vec3 col = (clamp(colg, vec3(0.), vec3(1.)) + clamp(colr, vec3(0.), vec3(1.)) + clamp(colb, vec3(0.), vec3(1.)));
    col = contrast(col, mix(1., .8, length(spot)));
    col = (smoothstep(0., 8., baseScale) * BlendOverlay(colRods, col)) + (smoothstep(7., 0., baseScale) * col);
    //vec3 col = colg;
    //vec3 col = colRods;
    //vec3 col =  clamp(colg, vec3(0.), vec3(1.));

    gl_FragColor = vec4(col, 1.0);
}`
});
// eyePass.uniforms.cones.value = cones;
composer.addPass(renderPass);
composer.addPass(eyePass);
document.addEventListener("mousedown", function (e) {
    animating = false;
});
document.addEventListener("mouseup", function (e) {
    animating = true;
});

function animate(time) {
    eyePass.uniforms.iTime.value = Math.random();
    cube.rotation.x = time / 2000;
    if (animating == true) {
        composer.render();
    }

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


// `

// 		uniform float opacity;

// 		uniform sampler2D tDiffuse;

// 		uniform vec2 resolution;

// 		uniform sampler2D cellTex;

// 		varying vec2 vUv;


// 		void main() {
//         vec4 texIn = texture2D(cellTex, vUv);
//         vec4 pass = texture2D(tDiffuse, vUv);
//         vec4 color = texIn * pass;


// 		gl_FragColor = color;


// 		}`