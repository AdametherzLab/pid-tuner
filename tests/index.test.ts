// REMOVED external import: import { describe, it, expect } from "bun:test";
import {
  FOPDTModel,
  zieglerNichols,
  cohenCoon,
  lambdaTuning,
  Simulator,
  ZieglerNicholsType,
  NoiseType,
} from "../src";

describe("FOPDTModel", () => {
  it("should delay response by dead time and follow step input", () => {
    const params = { K: 1, T: 5, L: 2, Ts: 1 };
    const model = new FOPDTModel(params);
    
    expect(model.getCurrentPV()).toBe(0);
    
    model.update(1);
    expect(model.getCurrentPV()).toBeCloseTo(0);
    
    model.update(1);
    expect(model.getCurrentPV()).toBeCloseTo(0.2);
    
    model.update(1);
    expect(model.getCurrentPV()).toBeCloseTo(0.36);
  });
});

describe("Auto-tune methods", () => {
  const validModel = { K: 1, T: 5, L: 2, Ts: 0.1 };

  it("Ziegler-Nichols Open-Loop should return correct gains", () => {
    const result = zieglerNichols(ZieglerNicholsType.OpenLoop, validModel);
    
    expect(result.Kp).toBeCloseTo(3);
    expect(result.Ti).toBeCloseTo(4);
    expect(result.Td).toBeCloseTo(1);
  });

  it("Cohen-Coon should calculate PID params with expected ratios", () => {
    const result = cohenCoon(validModel);
    const ratio = validModel.L / validModel.T;
    
    expect(result.Kp).toBeCloseTo((1.35 / 1) * (5/2) * (1 + 0.184 * ratio));
    expect(result.Ti).toBeCloseTo((2.5 * 2 * (1 + 0.184 * ratio)) / (1 + 0.611 * ratio));
  });

  it("should reject invalid FOPDT parameters", () => {
    const invalidModel = { K: -1, T: 5, L: 2, Ts: 0.1 };
    expect(() => zieglerNichols(ZieglerNicholsType.OpenLoop, invalidModel)).toThrow();
    expect(() => cohenCoon(invalidModel)).toThrow();
  });

  it("lambdaTuning should validate lambda parameter", () => {
    expect(() => lambdaTuning(validModel, { lambda: 0 })).toThrow();
    expect(() => lambdaTuning(validModel, { lambda: -2 })).toThrow();
  });
});

describe("Simulator", () => {
  const config = {
    duration: 5,
    timeStep: 0.1,
    stepAmplitude: 1,
    noise: { amplitude: 0.05, type: NoiseType.Uniform }
  };

  it("should generate valid simulation data", () => {
    const modelParams = { K: 1, T: 5, L: 1, Ts: 0.1 };
    const pidParams = { Kp: 2, Ti: 5, Td: 1, alpha: 0.1 };
    const simulator = new Simulator({ model: modelParams, pidParams, config });
    
    const result = simulator.runSimulation();
    expect(result.data.length).toBe(50);
    
    const finalPoint = result.data[result.data.length - 1];
    expect(finalPoint.processVariable).toBeGreaterThan(0.5);
    expect(finalPoint.controlOutput).toBeGreaterThan(0);
  });

  it("should reject mismatched time steps", () => {
    const invalidModel = { K: 1, T: 5, L: 1, Ts: 0.2 };
    const pidParams = { Kp: 2, Ti: 5, Td: 1, alpha: 0.1 };
    
    expect(() => new Simulator({
      model: invalidModel,
      pidParams,
      config: { ...config, timeStep: 0.1 }
    })).toThrow();
  });

  it("should handle noise injection correctly", () => {
    const modelParams = { K: 1, T: 5, L: 1, Ts: 0.1 };
    const pidParams = { Kp: 0.5, Ti: 10, Td: 0, alpha: 0.1 };
    const noisyConfig = { ...config, noise: { amplitude: 0.1, type: NoiseType.Gaussian } };
    
    const simulator = new Simulator({ model: modelParams, pidParams, config: noisyConfig });
    const result = simulator.runSimulation();
    
    const pvValues = result.data.map(p => p.processVariable);
    const hasNoise = pvValues.some(v => Math.abs(v - 1) > 0.05);
    expect(hasNoise).toBe(true);
  });
});