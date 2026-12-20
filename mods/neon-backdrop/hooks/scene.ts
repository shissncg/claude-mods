// The glows use the neon-cyber skin's accents. To make them stronger or fainter,
// change the first stop-opacity of each gradient.
export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="none">
<defs>
<linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#150c20"/>
<stop offset="0.5" stop-color="#0c0b16"/>
<stop offset="1" stop-color="#08121c"/>
</linearGradient>
<radialGradient id="magenta" cx="0.08" cy="0" r="0.7">
<stop offset="0" stop-color="#ff00ff" stop-opacity="0.17"/>
<stop offset="0.45" stop-color="#ff00ff" stop-opacity="0.05"/>
<stop offset="1" stop-color="#ff00ff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="cyan" cx="0.96" cy="1" r="0.7">
<stop offset="0" stop-color="#00ffff" stop-opacity="0.13"/>
<stop offset="0.45" stop-color="#00ffff" stop-opacity="0.04"/>
<stop offset="1" stop-color="#00ffff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="violet" cx="0.95" cy="0.05" r="0.55">
<stop offset="0" stop-color="#b066ff" stop-opacity="0.1"/>
<stop offset="1" stop-color="#b066ff" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1600" height="1000" fill="url(#base)"/>
<rect width="1600" height="1000" fill="url(#violet)"/>
<rect width="1600" height="1000" fill="url(#magenta)"/>
<rect width="1600" height="1000" fill="url(#cyan)"/>
</svg>`
