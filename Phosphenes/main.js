"use strict";
import * as THREE from 'three';
import { FlyControls } from 'three/addons/controls/FlyControls.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
const width = 1280;
const height = 720;

let animating = true;

//let arrays = [new Float32Array(10000), new Float32Array(10000), new Float32Array(10000), new Float32Array(10000), new Float32Array(10000), new Float32Array(10000)];
const pixelData0 = new Float32Array(6400);
const pixelData1 = new Float32Array(6400);
const pixelData2 = new Float32Array(6400);
const pixelData3 = new Float32Array(6400);
const pixelData4 = new Float32Array(6400);
const pixelData5 = new Float32Array(6400);
const pixelData6 = new Float32Array(6400);
const pixelData7 = new Float32Array(6400);
const pixelData8 = new Float32Array(6400);

const scene = new THREE.Scene();
const darkBlue = new THREE.Color().setRGB(0, 0, 130);
scene.background = darkBlue;

const Pcamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const Ocamera = new THREE.OrthographicCamera(width / -2, width / 2, height / 2, height / - 2, 1, 1000);
Ocamera.position.z = 2;

const DeltaTime = new THREE.Timer();

const video = document.createElement("video");
video.setAttribute("width", "1280");
video.setAttribute("height", "720");
video.src = "/media/Dashboardpxl.mp4";
video.loop = true;
video.play();
const cellsVid = video;
//document.body.appendChild(video);


navigator.mediaDevices.enumerateDevices();

//const constraints = { video: { deviceID: { exact: '28b7e03c5dcdf56f837da7991b70f22fbfe21eb036f80c94fd667f5a6a3a0cbf' } } };

// navigator.mediaDevices.getUserMedia(constraints).then(function (stream) {

//     // apply the stream to the video element used in the texture

//     video.srcObject = stream;
//     video.play();
// });

navigator.mediaDevices.getDisplayMedia().then(function (stream) {

    // apply the stream to the video element used in the texture

    video.srcObject = stream;
    video.play();
});

const cellsTexture = new THREE.VideoTexture(cellsVid);
//cellsTexture.colorSpace = THREE.SRGBColorSpace;

const renderer = new THREE.WebGLRenderer();
renderer.setSize(width, height);
document.body.appendChild(renderer.domElement);
let ctx = renderer.domElement.getContext("2d");

let renderTarget = new THREE.WebGLRenderTarget(width, height);
let renderTarget2 = new THREE.WebGLRenderTarget(width, height, { minFilter: THREE.LinearFilter, magFilter: THREE.NearestFilter, format: THREE.RGBAFormat, type: THREE.FloatType });
let renderTarget3 = new THREE.WebGLRenderTarget(width, height, { minFilter: THREE.LinearFilter, magFilter: THREE.NearestFilter, format: THREE.RGBAFormat, type: THREE.FloatType });

console.log(cellsTexture);


const firstPerson = new FlyControls(Pcamera, renderer.domElement);
firstPerson.movementSpeed = .05;
//firstPerson.lookSpeed = 0.01;
//firstPerson.mouseDragOn = true;
firstPerson.dragToLook = true;
//camera.position.set(0, 0, 5);
//firstPerson.update();

let geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
// const renderMaterial = new THREE.MeshPhongMaterial({
//     map: null,
// });
const cube = new THREE.Mesh(geometry, material);
geometry = new THREE.ConeGeometry(5, 8, 16);
const cone = new THREE.Mesh(geometry, material);
scene.add(cube);
scene.add(cone);
cone.position.z = -10;
cone.position.x = 3;


const eyePass = new THREE.ShaderMaterial({
    uniforms: {
        'tDiffuse': { value: renderTarget2 },
        'opacity': { value: 1.0 },
        'resolution': { value: [1280, 720] },
        'cellTex': { value: cellsTexture },
        'iTime': { value: 0.0 },
        'sceneBright': { value: 0.5 },
        'coneRodWeight': { value: 0. },
        'coneScale': { value: 0.5 },
        'rodScale': { value: 0.5 },
        'foveaSize': { value: 0.5 },
        'deut': { value: 0. },
        'protan': { value: 0. },
        'tritan': { value: 0. },
        'coneAmount': { value: 1. },
        'rodAmount': { value: 1. }

    },
    vertexShader: `

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
    fragmentShader: `
    uniform sampler2D tDiffuse;

    uniform float sceneBright;

    uniform sampler2D cellTex;

    uniform vec2 resolution;

    uniform float iTime;

    uniform float coneRodWeight;

    uniform float coneScale;

    uniform float rodScale;

    uniform float foveaSize;

    uniform float coneAmount;

    uniform float rodAmount;

    uniform float deut;
    uniform float protan;
    uniform float tritan;

    vec3 contrast (vec3 adjust, float contrast){
    adjust.rgb = ((adjust.rgb - 0.5) * max(contrast, 0.)) + 0.5;
    return adjust;
}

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
    //rods contrast adjust
    col.rgb = (col.rgb * step(colorset.x, 1.)) + step(1., colorset.x) * contrast(col.rgb + contrast((6. * col.rgb), .3), 4.);
    //cones contrast adjust
    col.rgb =  (col.rgb * step(1., colorset.x)) + step(colorset.x, 1.) * (contrast(col.rgb * 1.25 * smoothstep(0.12, 0.3, sceneBright), mix(3.1, 1.2, smoothstep(0.15, .4, sceneBright))));
    col.r = step(colorset.x, 1.) * protan * ((col.g + col.b) / 2.) + step(colorset.x, 1.) * mix(1., 0., protan) * col.r + col.r * step(1., colorset.x);
    col.g = step(colorset.x, 1.) * deut * ((col.r + col.b) / 2.) + step(colorset.x, 1.) * mix(1., 0., deut) * col.g + col.g * step(1., colorset.x);
    col.b = step(colorset.x, 1.) * tritan * ((col.g + col.r) / 2.) + step(colorset.x, 1.) * mix(1., 0., tritan) * col.b + col.b * step(1., colorset.x);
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
    vec3 greyScale = vec3(max(colorIn.r, max(colorIn.g, colorIn.b)));
    return greyScale;
}
    
void main()
{
    vec2  p = gl_FragCoord.xy / resolution.y;
    vec2 spot = (2.0 * gl_FragCoord.xy - resolution.xy) / min(resolution.x, resolution.y);
    float c = 0.5 * resolution.x / resolution.y;
    float baseScale = 15. * length(spot) - foveaSize;
    float scale = 30. * coneAmount;
    scale = scale + step(baseScale, 8.) * 10.* coneAmount;
    scale = scale + step(baseScale, 7.) * 30.* coneAmount;
    scale = scale + step(baseScale, 6.) * 40.* coneAmount;
    scale = scale + step(baseScale, 5.) * 50.* coneAmount;
    scale = scale + step(baseScale, 4.) * 60.* coneAmount;
    scale = scale + step(baseScale, 3.) * 100.* coneAmount;

    vec4 vg = voronoi(scale * p, scale, vec2(0.70, 0.), tDiffuse);
    vec4 vr = voronoi(scale * p, scale, vec2(0.50, 12.), tDiffuse);
    vec4 vb = voronoi(scale * p, scale, vec2(.20, 22.), tDiffuse);
    vec4 vRods = voronoi(70. * rodAmount * p, 70. * rodAmount, vec2(2., 25.), tDiffuse);

    // gamma
    vec3 colg = sqrt(vg.yzw) * 1.0 - (0.5 + coneScale) * vg.x;
    vec3 colr = sqrt(vr.yzw) * 1.0 - (0.5 + coneScale) * vr.x;
    vec3 colb = sqrt(vb.yzw) * 1.0 - (0.5 + coneScale) * vb.x;
    vec3 colRods = grey(sqrt(vRods.yzw) * 1.0 - (.8 + rodScale) * vRods.x);
    //colRods = clamp(colRods, vec3(0.), vec3(1.));
    //colRods = vec3((colRods.r * smoothstep(0., .7, colRods.r)), (colRods.g * smoothstep(0., .7, colRods.g)), (colRods.b * smoothstep(0., .7, colRods.b)));
    
    //vec3 colr = sqrt(vr.yzw);

    vec3 col = (clamp(colg, vec3(0.), vec3(1.)) + clamp(colr, vec3(0.), vec3(1.)) + clamp(colb, vec3(0.), vec3(1.)));
    //vec3 RodsAndCol = (smoothstep(0., 8., baseScale) * colRods) + (smoothstep(7., 0., baseScale) * col);
    col = mix((smoothstep(0., 9.3, baseScale) * colRods), col, mix(0., 1.0, smoothstep(0.1, .42, sceneBright * coneRodWeight)));
    //col = col;
    //col = RodsAndCol;
    //vec3 col =  clamp(colg, vec3(0.), vec3(1.));

    gl_FragColor = vec4(col, 1.0);
}`
});
const afterImagePass = new THREE.ShaderMaterial({
    uniforms: {

        'damp': { value: .96 },
        'tOld': { value: renderTarget },
        'tDiffuse': { value: cellsTexture },
        'sceneBright': { value: 0.0 },
        'oldSceneBright': { value: 0.0 }

    },
    vertexShader: /* glsl */`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
    fragmentShader: /* glsl */`

		uniform float damp;

		uniform sampler2D tOld;
		uniform sampler2D tDiffuse;

        uniform float sceneBright;

        uniform float oldSceneBright;

		varying vec2 vUv;

		vec4 when_gt( vec4 x, float y ) {

			return max( sign( x - y ), 0.8 );

		}

		void main() {

			vec4 texelOld = texture2D( tOld, vUv );
			vec4 texelNew = texture2D( tDiffuse, vUv);

			texelOld = texelOld * mix(0.8, 0.99, smoothstep(0., 0.4, oldSceneBright - sceneBright)) * when_gt( texelOld, 0.1 );
            vec4 invert = texelOld;
            invert.rgb = 1.0 - invert.rgb;

			gl_FragColor = max(texelNew, texelOld);
            //gl_FragColor = texelNew;

		}`


});

document.addEventListener("keydown", function (e) {
    animating = false;
    video.pause();
});
document.addEventListener("keyup", function (e) {
    animating = true;
    video.play();
});

let frame = 0;

let bufferScene = new THREE.Scene();
let finalMaterial = new THREE.MeshBasicMaterial({ map: renderTarget2.texture });
let plane = new THREE.PlaneGeometry(width, height);
let bufferObject = new THREE.Mesh(plane, afterImagePass);
bufferScene.add(bufferObject);
let quad = new THREE.Mesh(plane, finalMaterial);
scene.add(quad);
let eyeScene = new THREE.Scene();
let eyePlane = new THREE.Mesh(plane, eyePass);
eyeScene.add(eyePlane);
const reader = new FileReader();

let videoMaterial = new THREE.MeshBasicMaterial({ map: cellsTexture });
let videoScene = new THREE.Scene();
let videoPlane = new THREE.Mesh(plane, videoMaterial);
videoScene.add(videoPlane);

let luminosity = 0;
let lumSampleRate = 3;
let lumSampleCount = 0;
let oldLum = 0;




const gui = new GUI();
const cellFolder = gui.addFolder('Cell Parameters | SPACEBAR TO PAUSE');
cellFolder.add(eyePass.uniforms.coneRodWeight, 'value', 0, 2).name('Cone vs Rod Weight').setValue(1);
cellFolder.add(eyePass.uniforms.coneAmount, 'value', 0.1, 2).name('Amount of cone cells').setValue(1);
cellFolder.add(eyePass.uniforms.rodAmount, 'value', 0.1, 2).name('Amount of rod cells').setValue(1);
cellFolder.add(eyePass.uniforms.coneScale, 'value', -1, 1).name('Cone cell scale/overlap').setValue(0);
cellFolder.add(eyePass.uniforms.rodScale, 'value', -1, 1).name('Rod cell scale/overlap').setValue(0);
cellFolder.add(eyePass.uniforms.foveaSize, 'value', -2, 8).name('Fovea Size').setValue(2);
const colorBlindFolder = gui.addFolder("Colorblind (NOT PERFECT IT'S IN RGB)");
colorBlindFolder.add(eyePass.uniforms.deut, 'value', 0, 1).name('Deuteranopia').setValue(0);
colorBlindFolder.add(eyePass.uniforms.protan, 'value', 0, 1).name('Protanopia').setValue(0);
colorBlindFolder.add(eyePass.uniforms.tritan, 'value', 0, 1).name('Tritanopia').setValue(0);





function animate(time) {
    if (animating == true) {
        //DeltaTime.update();
        eyePass.uniforms.iTime.value = frame;
        //console.log(DeltaTime.getDelta());
        renderer.setRenderTarget(renderTarget2);
        renderer.render(videoScene, Ocamera);
        //let imageData = ctx.getImageData(0, 0, width, height);
        //console.log(ctx);


        if (lumSampleCount % lumSampleRate == 0) {
            renderer.readRenderTargetPixels(renderTarget2, width / 4, height / 4, 40, 40, pixelData0);
            renderer.readRenderTargetPixels(renderTarget2, width / 2, height / 4, 40, 40, pixelData1);
            renderer.readRenderTargetPixels(renderTarget2, width - width / 4, height / 4, 40, 40, pixelData2);
            renderer.readRenderTargetPixels(renderTarget2, width / 4, height - height / 4, 40, 40, pixelData3);
            renderer.readRenderTargetPixels(renderTarget2, width / 2, height - height / 4, 40, 40, pixelData4);
            renderer.readRenderTargetPixels(renderTarget2, width - width / 4, height - height / 4, 40, 40, pixelData5);
            renderer.readRenderTargetPixels(renderTarget2, width / 4, height - height / 2, 40, 40, pixelData6);
            renderer.readRenderTargetPixels(renderTarget2, width / 2, height - height / 2, 40, 40, pixelData7);
            renderer.readRenderTargetPixels(renderTarget2, width - width / 4, height / 2, 40, 40, pixelData8);
            for (let p = 0; p < 6400; p++) {
                luminosity += pixelData0[p];
                luminosity += pixelData1[p];
                luminosity += pixelData2[p];
                luminosity += pixelData3[p];
                luminosity += pixelData4[p];
                luminosity += pixelData5[p];
                luminosity += pixelData6[p];
                luminosity += pixelData7[p];
                luminosity += pixelData8[p];
                //luminosity += Math.max(pixelData0[p], pixelData1[p], pixelData2[p], pixelData3[p], pixelData4[p], pixelData5[p], pixelData6[p], pixelData7[p], pixelData8[p]);
            }
            luminosity = luminosity / 57600;
        }
        //renderer.setRenderTarget(renderTarget2);
        renderer.render(bufferScene, Ocamera);

        let t = renderTarget;
        renderTarget = renderTarget2;
        renderTarget2 = t;
        quad.material.map = renderTarget2.texture;
        eyePass.uniforms.tDiffuse.value = renderTarget2.texture;
        afterImagePass.uniforms.tOld.value = renderTarget.texture;


        eyePass.uniforms.sceneBright.value = luminosity;
        afterImagePass.uniforms.sceneBright.value = luminosity;
        //console.log(luminosity);

        if (lumSampleCount % (lumSampleRate * 50) == 0) {
            oldLum = luminosity;
            afterImagePass.uniforms.oldSceneBright.value = oldLum;
        }
        lumSampleCount++;
        frame += 0.000526;
        if (frame > 20) {
            frame = 0;
        }
        renderer.setRenderTarget(null);
        renderer.render(eyeScene, Ocamera);
    }


}
//renderer.render(scene, camera);
renderer.setAnimationLoop(animate);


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