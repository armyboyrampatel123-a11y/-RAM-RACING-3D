'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const requiredIds = ['start', 'garage', 'raceCountdown', 'pauseBtn', 'checkpointHud'];
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const counts = new Map();
for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);

for (const id of requiredIds) {
  assert.ok(counts.has(id), `Missing required game element: #${id}`);
}
for (const [id, count] of counts) {
  assert.equal(count, 1, `Duplicate HTML id "${id}" appears ${count} times`);
}

assert.match(html, /<\s*script\b[^>]*type=["']importmap["']/i, 'Three.js import map is missing');
assert.match(html, /\"three\"\s*:\s*\"\.\/vendor\/three\.module\.js\"/, 'Three.js must load from the locally bundled Android asset, not a network CDN');
assert.doesNotMatch(html, /unpkg\.com\/three/, 'Android game must not depend on the external Three.js CDN');
assert.match(html, /<\s*script\b[^>]*type=["']module["']/i, 'Game module script is missing');
assert.match(html, /new THREE\.WebGLRenderer/, 'WebGL renderer initialization is missing');
assert.match(html, /requestAnimationFrame\(animate\)/, 'Animation loop is missing');
assert.match(html, /function animate\(\)\{requestAnimationFrame\(animate\);if\(document\.hidden\)return;/, 'Animation loop should skip rendering while the page is hidden');
assert.match(html, /webglcontextlost/, 'WebGL context-loss recovery handler is missing');
assert.match(html, /webglcontextrestored/, 'WebGL context-restore handler is missing');
assert.match(html, /addEventListener\('blur',\(\)=>\{if\(running\)pauseRace\(\);\}\)/, 'Game should pause and clear driving inputs when the window loses focus');
assert.match(html, /rrGraphicsRecovery/, 'Graphics recovery status overlay is missing');
assert.match(html, /id="rrLoadingStatus"/, 'Loading screen should expose a status message for startup failures');
assert.match(html, /window\.addEventListener\("error",fail\)/, 'Startup script errors should be surfaced instead of leaving the loading screen stuck');
assert.match(html, /window\.addEventListener\("unhandledrejection",fail\)/, 'Module loading failures should be surfaced instead of leaving the loading screen stuck');
assert.match(html, /setTimeout\(\(\)=>fail\(\{message:"Startup timed out after 25 seconds/, 'A startup watchdog should report a distinct timeout after 25 seconds');
assert.match(html, /Game startup error: /, 'Startup failures should show a useful error reason instead of a generic internet message');
assert.match(html, /event\?\.reason\?\.message\|\|event\?\.message/, 'Startup diagnostics should read JavaScript and module rejection messages');
assert.match(html, /Startup timed out after 25 seconds/, 'Startup timeout should have a distinct diagnostic message');
assert.match(html, /id="rrLoadingRetry"/, 'Loading failure should provide a retry control');
assert.match(html, /location\.reload\(\)/, 'Loading retry should reload the game');
assert.match(html, /activePointers=new Set\(\)/, 'Touch controls should track simultaneous pointers independently');
assert.match(html, /keys\[k\]=!!keyboardKeys\[k\]\|\|!!\(button&&button\._rrActivePointers&&button\._rrActivePointers\.size\)/, 'A control should combine keyboard state with all active touch pointers');
assert.match(html, /b\.classList\.add\('active'\)/, 'Pressed touch controls should show visible feedback');
assert.match(html, /if\(activePointers\.size===0\)b\.classList\.remove\('active'\)/, 'Touch feedback should clear only after the final pointer releases');
assert.match(html, /\.ctrl\.active,\.ctrl:active/, 'Touch controls should have a clear pressed visual state');
assert.match(html, /data-key="ArrowLeft" aria-label="Steer left"/, 'Left steering control should have an accessible name');
assert.match(html, /data-key="ArrowRight" aria-label="Steer right"/, 'Right steering control should have an accessible name');
assert.match(html, /data-key="ArrowDown" aria-label="Brake and reverse"/, 'Brake control should have an accessible name');
assert.match(html, /data-key="ArrowUp" aria-label="Accelerate"/, 'Accelerator control should have an accessible name');
assert.match(html, /id="nitroBtn" aria-label="Activate nitro boost"/, 'Nitro control should have an accessible name');
assert.match(html, /id="gearDownBtn" aria-label="Shift down one gear"/, 'Gear-down control should have an accessible name');
assert.match(html, /id="gearUpBtn" aria-label="Shift up one gear"/, 'Gear-up control should have an accessible name');
assert.match(html, /id="clutchBtn" aria-label="Hold clutch"/, 'Clutch control should have an accessible name');
assert.match(html, /clutchKeyboardHeld=false,clutchPointers=new Set\(\)/, 'Clutch keyboard and touch holds should be tracked separately');
assert.match(html, /clutchKeyboardHeld=true;setClutch\(false\)/, 'Keyboard clutch press should register as a held input');
assert.match(html, /clutchPointers\.add\(e\.pointerId\)/, 'Touch clutch should track each active pointer');
assert.match(html, /clutchKeyboardHeld\|\|clutchPointers\.size>0/, 'Clutch should stay engaged while either input remains held');
assert.match(html, /id="driftBtn" aria-label="Hold handbrake to drift"/, 'Drift control should have an accessible name');
assert.match(html, /id="leftSignal" aria-label="Toggle left turn signal"/, 'Left indicator should have an accessible name');
assert.match(html, /id="rightSignal" aria-label="Toggle right turn signal"/, 'Right indicator should have an accessible name');
assert.match(html, /id="hornBtn" aria-label="Sound car horn"/, 'Horn should have an accessible name');
assert.match(html, /id="cycleBtn" aria-label="Toggle day and night mode"/, 'Day/night control should have an accessible name');
assert.match(html, /id="resumeBtn" aria-label="Resume race"/, 'Resume control should have an accessible name');
assert.match(html, /id="leftSignal" aria-label="Toggle left turn signal" aria-pressed="false"/, 'Left indicator should expose its initial pressed state');
assert.match(html, /id="rightSignal" aria-label="Toggle right turn signal" aria-pressed="false"/, 'Right indicator should expose its initial pressed state');
assert.match(html, /function updateIndicatorAccessibility\(\)/, 'Indicator state changes should update accessible pressed states');
assert.match(html, /if\(!e\.repeat&&\(e\.key==='q'\|\|e\.key==='Q'\)\)\{indicatorMode=indicatorMode==='left'\?'off':'left';updateIndicatorAccessibility\(\);\}/, 'Q key should toggle left indicator only once per physical press');
assert.match(html, /if\(!e\.repeat&&\(e\.key==='e'\|\|e\.key==='E'\)\)\{indicatorMode=indicatorMode==='right'\?'off':'right';updateIndicatorAccessibility\(\);\}/, 'E key should toggle right indicator only once per physical press');
assert.match(html, /if\(\(e\.key==='q'\|\|e\.key==='Q'\)&&indicatorMode==='left'\)\{indicatorMode='off';updateIndicatorAccessibility\(\);\}/, 'Releasing Q should clear left indicator visual and accessible state');
assert.match(html, /if\(\(e\.key==='e'\|\|e\.key==='E'\)&&indicatorMode==='right'\)\{indicatorMode='off';updateIndicatorAccessibility\(\);\}/, 'Releasing E should clear right indicator visual and accessible state');
assert.match(html, /left\.classList\.toggle\('active',indicatorMode==='left'\)/, 'Indicator accessibility sync should also update left visual state');
assert.match(html, /right\.classList\.toggle\('active',indicatorMode==='right'\)/, 'Indicator accessibility sync should also update right visual state');
assert.match(html, /indicatorMode='off';updateIndicatorAccessibility\(\);}/, 'Pausing should reset indicator visual and accessible states');
assert.match(html, /updateIndicatorAccessibility\(\);\}\);document\.querySelector\('#rightSignal'\)/, 'Left indicator click should update accessible state');
assert.match(html, /document\.querySelector\('#cycleBtn'\)\.setAttribute\('aria-pressed',String\(night\)\)/, 'Day/night toggle should expose its active state');
assert.match(html, /function updateControlVisual\(k\)/, 'Keyboard input should update the matching on-screen control state');
assert.match(html, /keyboardKeys\[e\.key\]=true;syncDrivingKey\(e\.key\);updateControlVisual\(e\.key\)/, 'Keydown should combine keyboard state and highlight the corresponding driving control');
assert.match(html, /keyboardKeys\[e\.key\]=false;syncDrivingKey\(e\.key\);updateControlVisual\(e\.key\)/, 'Keyup should clear keyboard state while preserving active touch pointers');
assert.match(html, /button\._rrActivePointers&&button\._rrActivePointers\.size/, 'Keyboard visual feedback should preserve simultaneous touch feedback');
assert.match(html, /const keys=\{\},keyboardKeys=\{\}/, 'Keyboard-held input should be tracked separately from touch input');
assert.match(html, /function syncDrivingKey\(k\)/, 'Effective driving input should combine keyboard and touch state');
assert.match(html, /keyboardKeys\[e\.key\]=false;syncDrivingKey\(e\.key\)/, 'Releasing a keyboard key should preserve an active touch press');
assert.match(html, /syncDrivingKey\(k\);if\(activePointers\.size===0\)/, 'Releasing a touch pointer should preserve a held keyboard key');
assert.match(html, /b\._rrActivePointers=activePointers/, 'Each touch control should expose its active pointers for reset');
assert.match(html, /if\(b\._rrActivePointers\)b\._rrActivePointers\.clear\(\)/, 'Pause and focus loss should clear stale touch pointer state');

for (const symbol of ['startRaceCountdown', 'triggerCrashFeedback', 'updateGarageBuildPreview']) {
  assert.ok(html.includes(symbol), `Missing core game function: ${symbol}`);
}

const moduleMatch = html.match(/<script\b[^>]*type=["']module["'][^>]*>([\s\S]*?)<\/script>/i);
assert.ok(moduleMatch, 'Could not extract the game JavaScript module');
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ram-racing-check-'));
const modulePath = path.join(tempDir, 'game.mjs');
try {
  fs.writeFileSync(modulePath, moduleMatch[1]);
  const syntax = spawnSync(process.execPath, ['--check', modulePath], { encoding: 'utf8' });
  assert.equal(syntax.status, 0, `Game JavaScript syntax check failed:\n${syntax.stderr || syntax.stdout}`);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

assert.match(html, /function applyEnvironmentReflections\(\)/, 'WebGL-compatible environment reflections should be configured');
assert.match(html, /material\.envMapIntensity=material\.isMeshPhysicalMaterial\?1\.15:\.82/, 'Standard and physical materials should receive controlled environment reflection intensity');
assert.match(html, /applyEnvironmentReflections\(\);/, 'Environment reflections should be applied to scene materials before the render loop');

assert.match(html, /const headlightGlowMeshes=\[\]/, 'Emissive headlight glow meshes should be created');
assert.match(html, /const tailGlowMeshes=\[\]/, 'Emissive taillight glow meshes should be created');
assert.match(html, /THREE\.AdditiveBlending/, 'Light glow meshes should use additive blending');
assert.match(html, /headlightGlowMeshes\.forEach\(glow=>\{glow\.visible=night/, 'Headlight glow should follow day/night mode');
assert.match(html, /tailGlowMeshes\.forEach\(glow=>\{glow\.visible=night/, 'Taillight glow should follow day/night mode');

assert.match(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'), /\"three\"\s*:\s*\"0\.160\.0\"/, 'Three.js must be pinned as a local production dependency');
assert.match(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'), /node_modules\/three\/build\/three\.module\.js/, 'Build must copy Three.js into the packaged web assets');

assert.match(html, /const paintNormalMap=new THREE\.CanvasTexture\(paintNormalCanvas\),paintRoughnessMap=new THREE\.CanvasTexture\(paintRoughCanvas\),paintMetalnessMap=new THREE\.CanvasTexture\(paintMetalCanvas\)/, 'Automotive paint should use procedural normal, roughness, and metalness maps');
assert.match(html, /metalnessMap:paintMetalnessMap/, 'Automotive PBR paint should use a metalness data map');
assert.match(html, /roughnessMap:paintRoughnessMap/, 'Automotive PBR paint should use a roughness data map');
assert.match(html, /normalMap:paintNormalMap,normalScale:new THREE\.Vector2\(\.12,\.12\)/, 'Automotive PBR paint should use subtle orange-peel normal detail');
assert.match(html, /clearcoat:1,clearcoatRoughness:\.1/, 'Automotive paint should retain a clearcoat finish');
assert.match(html, /map\.colorSpace=THREE\.NoColorSpace/, 'PBR data maps must not be interpreted as color textures');

console.log(`RAM RACING 3D quality checks passed: ${requiredIds.length} required UI elements, ${ids.length} unique IDs, core systems, and JavaScript syntax.`);

assert.match(html, /function terrainHash\(x,z\)/, 'Terrain should use deterministic procedural noise');
assert.match(html, /function terrainNoise\(x,z\)/, 'Terrain noise should interpolate smoothly between lattice samples');
assert.match(html, /function terrainHeight\(x,z\)/, 'Terrain height should combine multiple noise scales');
assert.match(html, /new THREE\.PlaneGeometry\(600,600,120,120\)/, 'Terrain should use a subdivided mesh for procedural height variation');
assert.match(html, /groundVertices\.setZ\(i,terrainHeight\(x,z\)\)/, 'Procedural terrain heights should be applied to ground vertices');

assert.match(html, /normalCanvas\.width=128;normalCanvas\.height=128/, 'Terrain normal map should be generated procedurally');
assert.match(html, /new THREE\.CanvasTexture\(normalCanvas\)/, 'Procedural normal pixels should become a GPU texture');
assert.match(html, /normalMap:terrainNormalMap/, 'Terrain material should use its procedural normal map');
assert.match(html, /normalScale:new THREE\.Vector2\(\.42,\.42\)/, 'Terrain normal strength should stay subtle');

assert.match(html, /roughnessCanvas\.width=128;roughnessCanvas\.height=128/, 'Terrain roughness map should be generated procedurally');
assert.match(html, /new THREE\.CanvasTexture\(roughnessCanvas\)/, 'Procedural roughness pixels should become a texture');
assert.match(html, /roughnessMap:terrainRoughnessMap/, 'Terrain material should use the procedural roughness map');
assert.match(html, /terrainRoughnessMap\.colorSpace=THREE\.NoColorSpace/, 'Roughness data must use a non-color texture space');

assert.match(html, /aoCanvas\.width=128;aoCanvas\.height=128/, 'Terrain ambient occlusion map should be generated procedurally');
assert.match(html, /new THREE\.CanvasTexture\(aoCanvas\)/, 'Ambient occlusion pixels should become a texture');
assert.match(html, /groundGeometry\.setAttribute\('uv2'/, 'Terrain geometry should expose UV2 coordinates for ambient occlusion');
assert.match(html, /aoMap:terrainAOMap,aoMapIntensity:\.72/, 'Terrain material should use a subtle ambient occlusion map');

assert.match(html, /skyCanvas\.width=512;skyCanvas\.height=256/, 'Equirectangular sky environment should be generated at a lightweight resolution');
assert.match(html, /THREE\.EquirectangularReflectionMapping/, 'Sky texture should use equirectangular environment mapping');
assert.match(html, /scene\.environment=skyEnvironment/, 'Scene should use the sky texture for environment lighting and reflections');
assert.match(html, /scene\.background=night\?new THREE\.Color\(0x07101f\):skyEnvironment/, 'Day/night toggle should restore the environment sky background');

assert.match(html, /sun\.shadow\.mapSize\.set\(1024,1024\)/, 'Directional light should use a practical shadow map resolution');
assert.match(html, /sun\.shadow\.radius=4/, 'Directional shadows should use a soft penumbra');
assert.match(html, /sun\.shadow\.normalBias=\.025/, 'Shadow normal bias should reduce surface acne');
assert.match(html, /sun\.shadow\.blurSamples=8/, 'Soft shadow filtering should use multiple blur samples');

assert.match(html, /const ambientParticleCount=96/, 'Ambient particle count should remain bounded for mobile performance');
assert.match(html, /new THREE\.Points\(ambientParticleGeometry,ambientParticleMaterial\)/, 'Ambient particles should render as a Three.js point cloud');
assert.match(html, /ambientPoints\.needsUpdate=true/, 'Ambient particle positions should update during animation');
assert.match(html, /ambientParticles\.visible=!rainMode/, 'Ambient dust particles should hide while rain effects are active');

assert.match(html, /const volumetricHeadlightBeams=\[\]/, 'Volumetric headlight shafts should be registered');
assert.match(html, /new THREE\.CylinderGeometry\(0,4\.4,34,16,1,true\)/, 'Light shafts should use lightweight open cone geometry');
assert.match(html, /volumetricHeadlightBeams\.forEach\(beam=>\{beam\.visible=night/, 'Volumetric beams should follow day/night mode');

assert.match(html, /const speedStreakCount=28/, 'Motion streak count should remain bounded for mobile performance');
assert.match(html, /new THREE\.LineSegments\(speedStreakGeometry,speedStreakMaterial\)/, 'Motion blur cues should use lightweight line segments');
assert.match(html, /speedStreaks\.visible=running&&!showroomActive&&speed>65/, 'Motion streaks should activate only during fast gameplay');

assert.match(html, /renderer\.outputColorSpace=THREE\.SRGBColorSpace/, 'Renderer should output colors in the sRGB color space');
assert.match(html, /renderer\.toneMapping=THREE\.ACESFilmicToneMapping/, 'Renderer should use ACES filmic tone mapping');
assert.match(html, /renderer\.toneMappingExposure=1\.08/, 'Cinematic color grading should use a controlled exposure');
