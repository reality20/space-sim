export const PLANETARY_CONSTANTS = {
  Sun: { mass: 1.98847e30, radius: 6.957e8, J2: 2e-7, spinAngularMomentum: 1.9e41 },
  Mercury: { mass: 3.3011e23, radius: 2.4397e6, J2: 6e-5, spinAngularMomentum: 5.1e34 },
  Venus: { mass: 4.8675e24, radius: 6.0518e6, J2: 4.458e-6, spinAngularMomentum: -4.3e38 },
  Earth: { mass: 5.9722e24, radius: 6.371e6, J2: 1.08263e-3, spinAngularMomentum: 7.07e33 },
  Moon: { mass: 7.342e22, radius: 1.7371e6, J2: 2.03e-4, spinAngularMomentum: 2.7e34 },
  Mars: { mass: 6.4171e23, radius: 3.3895e6, J2: 1.96e-3, spinAngularMomentum: 1.03e35 },
  Jupiter: { mass: 1.8982e27, radius: 6.9911e7, J2: 1.47e-2, spinAngularMomentum: 6.8e38 },
  Saturn: { mass: 5.6834e26, radius: 5.8232e7, J2: 1.62e-2, spinAngularMomentum: 3.9e37 },
  Uranus: { mass: 8.681e25, radius: 2.5362e7, J2: 3.34e-3, spinAngularMomentum: -2.2e35 },
  Neptune: { mass: 1.02413e26, radius: 2.4622e7, J2: 4.11e-3, spinAngularMomentum: -2.3e36 },
};

export const COSMIC_CONSTANTS = {
  PLANCK_CONSTANT: 6.62607015e-34,
  REDUCED_PLANCK_CONSTANT: 1.054571817e-34,
  FINE_STRUCTURE: 7.2973525693e-3,
  COMPTON_WAVELENGTH_ELECTRON: 2.42631023867e-12,
  BOHR_RADIUS: 5.29177210903e-11,
  ELECTRON_MASS: 9.1093837015e-31,
  PROTON_MASS: 1.67262192569e-27,
  NEUTRON_MASS: 1.67492749804e-27,
  AVOGADRO: 6.02214076e23,
  FARADAY: 96485.33212,
  RYDBERG_CONSTANT: 1.0973731568160e7,
  BOHR_MAGNETON: 9.2740100783e-24,
  NUCLEAR_MAGNETON: 5.0507837461e-27,
  WEAK_MIXING_ANGLE: 0.23126,
  FERMI_COUPLING: 1.1663787e-5,
  V_CKM: 0.974,
  W_BOSON_MASS: 80.379 * 1.78266192e-27,
  Z_BOSON_MASS: 91.1876 * 1.78266192e-27,
  HIGGS_VEV: 246e9,
  HIGGS_MASS: 125.1 * 1.78266192e-27,
  GLUON_STRONG_COUPLING: 0.1181,
  G_F: 1.1663787e-5,
};

export const SOLAR_PARTICLES = {
  alpha: { mass: 4 * 1.6726219e-27, charge: 2 * 1.602e-19, abundance: 0.04 },
  He3: { mass: 3 * 1.6726219e-27 - 10.2 * 1.78266192e-27, charge: 2 * 1.602e-19, abundance: 0.0004 },
  CNO: { massGeV: 14, charge: 6, abundance: 0.001 },
  FeNi: { massGeV: 56, charge: 26, abundance: 0.0001 },
};

export const INTERSTELLAR_MEDIUM = {
  HI_DENSITY: 0.5,
  HII_DENSITY: 0.01,
  H2_DENSITY: 100,
  DUST_DENSITY: 1e-21,
  MAGNETIC_FIELD: 5e-9,
  COSMIC_RAY_DENSITY: 1e-9,
  IONIZATION_FRACTION: 1e-4,
};

export const FUNDAMENTAL_FORCES = {
  GRAVITATIONAL_STRENGTH: 1.0,
  ELECTROMAGNETIC_STRENGTH: 1 / 137.036,
  WEAK_STRENGTH: 1e-5,
  STRONG_STRENGTH: 1.0,
  RANGE_GRAV: Infinity,
  RANGE_EM: Infinity,
  RANGE_WEAK: 2.5e-18,
  RANGE_STRONG: 1.7e-15,
};

export function standardModelLagrangian(): {
  gaugeKinetic: string;
  higgs: string;
  yukawa: string;
  ckm: string;
  qcd: string;
  weinberg: string;
} {
  return {
    gaugeKinetic: "L_gauge = -1/4 F^a_{μν} F^{aμν} (for each SU(3)_C × SU(2)_L × U(1)_Y gauge field)",
    higgs: "L_Higgs = (D_μ Φ)†(D^μ Φ) - μ^2 Φ†Φ - λ(Φ†Φ)^2",
    yukawa: "L_Yukawa = -y_u × Q_L Φ̃ u_R - y_d × Q_L Φ d_R - y_e × L_L Φ e_R + h.c.",
    ckm: "L_ckm = Q_L → [V_CKM] u_R (CKM matrix with |V_us| = 0.974, |V_ub| = 0.0037)",
    qcd: "L_QCD = -1/4 G^a_{μν} G^{aμν} + Σ ψ̄_f [iγ^μ D_μ] ψ_f (Λ_QCD ≈ 200 MeV)",
    weinberg: "L_weinberg = n_ν × (ν̄_L C^(-1) m_ν ν_L) + δm_ν^2/m_ν^2 < 1",
  };
}

export const STANDARD_MODEL_MATTER = {
  FUNDAMENTAL_PARTICLES: {
    quarks: {
      up: { mass: 2.16e-3, charge: "+2/3", spin: "1/2", color: "red/green/blue", generation: 1 },
      down: { mass: 4.67e-3, charge: "-1/3", spin: "1/2", color: "red/green/blue", generation: 1 },
      strange: { mass: 0.093, charge: "-1/3", spin: "1/2", color: "red/green/blue", generation: 2 },
      charm: { mass: 1.27, charge: "+2/3", spin: "1/2", color: "red/green/blue", generation: 2 },
      bottom: { mass: 4.18, charge: "-1/3", spin: "1/2", color: "red/green/blue", generation: 3 },
      top: { mass: 172.76, charge: "+2/3", spin: "1/2", color: "red/green/blue", generation: 3 },
    },
    leptons: {
      electron: { mass: 5.11e-4, charge: -1, spin: "1/2", lepton: 1 },
      muon: { mass: 0.106, charge: -1, spin: "1/2", lepton: 2 },
      tau: { mass: 1.777, charge: -1, spin: "1/2", lepton: 3 },
      nu_e: { mass: "~0", charge: 0, spin: "1/2", lepton: 1 },
      nu_mu: { mass: "~0", charge: 0, spin: "1/2", lepton: 2 },
      nu_tau: { mass: "~0", charge: 0, spin: "1/2", lepton: 3 },
    },
    bosons: {
      photon: { mass: 0, charge: 0, spin: 1, force: "electromagnetic" },
      gluon: { mass: 0, charge: 0, spin: 1, force: "strong (8 color combinations)" },
      W_plus: { mass: 80.379, charge: 1, spin: 1, force: "weak" },
      W_minus: { mass: 80.379, charge: -1, spin: 1, force: "weak" },
      Z: { mass: 91.1876, charge: 0, spin: 1, force: "weak" },
      Higgs: { mass: 125.1, charge: 0, spin: 0, force: "Yukawa (mass generation)" },
      graviton: { mass: 0, charge: 0, spin: 2, force: "gravity (not SM, but GR predicts)" },
    },
  },
};

export const COSMIC_RAY_COMPOSITION = {
  protons: 0.90,
  alpha: 0.09,
  heavier: 0.01,
};

export const COSMIC_RAY_ENERGY_SPECTRUM = {
  powerLawIndex: 2.7,
  kneeEnergyGeV: 3e6,
  ankleEnergyGeV: 3e9,
  ultraHighEnergyCutoff: 5e10,
};

export const STANDARD_MODEL_INTERACTIONS = {
  electroweakUnification: {
    energyScale: 100e9,
    couplingUnified: 0.03,
    symmetryBreakingAt: 246e9,
  },
  colorConfinement: {
    lambdaQCD: 200e6,
    fluxTubeTension: 1,
  },
  chiralSymmetryBreaking: {
    sigmaMeson: 500e6,
    constituentQuarkMass: 300e6,
  },
};
