# Active Context: Spacecraft Simulator

## Current State

**Project Status**: ✅ Expanded physics engine complete; ready for simulation integration.

The project is a Next.js 16 + React 19 ultra-high-fidelity spacecraft dynamics simulator rendered in 3D with Three.js/r3f. The physics engine has been expanded with rigorous orbital mechanics, general relativity, Standard Model radiation physics, and environment modeling.

## Recently Completed

- [x] Expanded orbital mechanics: Kepler elliptic/hyperbolic solver, state propagation, perturbations
- [x] Multi-body n-body gravity with optional GR correction (Schwarzschild 1 + 3rs/2r)
- [x] J2 oblateness perturbation, Lense-Thirring frame dragging
- [x] Solar Radiation Pressure (SRP), third-body Lagrange perturbation, exponential atmospheric drag
- [x] Quaternion attitude kinematics (Euler/RK4/Verlet/DOPRI45 integrators)
- [x] Relativistic submodule: Schwarzschild/Kerr metrics, Christoffel symbols, geodesic RHS, precession, lensing, Shapiro delay, gravitational redshift, cosmological redshift, GW strain/chirp
- [x] Standard Model submodule: fundamental particles, interactions/forces, cosmic ray Gleeson-Ahmed modulation, SEP events, radiation belt flux (Randall-Van Allen), gyro/diffusion, pair production, Klein-Nishina, Higgs/Yukawa
- [x] Environment model: pressure by altitude/body, dose rate, magnetopause, plasma beta, spectral/bolometric flux, environment classification, SPE/SEP scoring
- [x] Spacecraft dynamics: multi-integrator wrapper, attitude integration, ΔV control apply-path
- [x] Typecheck clean, lint clean, `next build` compiles successfully

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/lib/physics/orbit.ts` | Orbital mechanics + perturbations + integrators + relativity | ✅ Expanded |
| `src/lib/physics/relativity.ts` | GR utilities (Schwarzschild/Kerr, lensing, precession) | ✅ Expanded |
| `src/lib/physics/standardModel.ts` | Standard Model physics, radiation, particles | ✅ Expanded |
| `src/lib/physics/quaternion.ts` | Quaternion math | ✅ Added |
| `src/lib/physics/environment.ts` | Body/local environment modeling | ✅ Added |
| `src/lib/physics/spacecraftDynamics.ts` | Spacecraft GNC integration wrapper | ✅ Added |
| `src/lib/physics/radiation.ts` | Solar wind, SRP, radiation pressure | ✅ Existing |
| `src/lib/physics/units.ts` | Physical constants + helpers | ✅ Existing |
| `src/lib/physics/spacecraft.ts` | Spacecraft parts model | ✅ Existing |
| `src/app/page.tsx` | Client entry | ✅ Ready |

## Current Focus

Next step should be wiring the new physics into `CelestialBodies`/`SimulatorScene` and exposing selectable integrator/physics toggles in `ControlPanel`.

## Session History

| Date | Changes |
|------|---------|
| 2026-06-06 | Expanded physics engine to include rigorous GR, Standard Model radiation, orbital perturbations, quaternion dynamics, and environment modeling; typecheck/build verified |
