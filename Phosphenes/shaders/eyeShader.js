/**
 * @module eyeShader
 */


/**
 * Full-screen copy shader pass.
 *
 * @constant
 * @type {ShaderMaterial~Shader}
 */
const eyeShader = {

	name: 'eyeShader',

	uniforms: {

		'tDiffuse': { value: null },
		'opacity': { value: 1.0 },
		'resolution': { value: [1280, 720] },
		'cones': { value: null },
		'cellTex': { value: null }

	},

	vertexShader: /* glsl */`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,

	fragmentShader: /* glsl */`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		uniform vec2 resolution;

		uniform vec2 cones[1000];

		uniform sampler2D cellTex;

		varying vec2 vUv;

		float sdCircle (vec2 p, float r){
		return length(p) - r;
		}



		void main() {
		vec2 Nuv = (2.0*gl_FragCoord.xy-resolution)/min(resolution.x,resolution.y);
		float color = 1.;
		for(int i = 0; i < cones.length(); i++){
			float d = sdCircle(cones[i] - Nuv, 0.01);
			d = step(0., d);
			color *= d;
		}


		gl_FragColor = vec4(color, color, color, 1.);


		}`

};

export { eyeShader };



// void main() {

// 			vec4 texel = texture2D(tDiffuse, vUv);
// 	gl_FragColor = opacity * texel;


// } `


// void main() {

// 		vec3 circle = vec3(0.5, 0.5, 0.3);
// 		float d = length(gl_FragCoord.xy - circle.xy) - circle.z;

// 	gl_FragColor = vec4(d, d, d, 1.);


// } `


// 'cones': { value: [0.02, 0.02, 0.5, 0.6, 0.8, 0.9, 0.3, 0.4] }