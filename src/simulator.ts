import { EventEmitter } from 'events';
import { type FOPDTModelParams, type PIDParams, type SimulationConfig, type SimulationPoint, type SimulationResult, type NoiseConfig, NoiseType } from './types';

export class Simulator extends EventEmitter {
  #modelParams: FOPDTModelParams;
  #pidParams: PIDParams;
  #config: SimulationConfig;
  #data: SimulationPoint[] = [];
  #currentTime = 0;
  #processVariable = 0;
  #integralSum = 0;
  #prevError = 0;
  #prevDerivative = 0;
  #controlBuffer: number[] = [];

  constructor(params: {
    model: FOPDTModelParams;
    pidParams: PIDParams;
    config: SimulationConfig;
  }) {
    super();
    const { model, pidParams, config } = params;

    if (Math.abs(model.Ts - config.timeStep) > 1e-6) {
      throw new Error('Model sample time must match simulation time step');
    }

    this.#modelParams = model;
    this.#pidParams = pidParams;
    this.#config = config;

    const bufferSize = Math.round(model.L / model.Ts);
    this.#controlBuffer = Array(bufferSize).fill(0);
  }

  runSimulation(): SimulationResult {
    this.emit('start');
    this.#initializeSimulation();

    const steps = Math.round(this.#config.duration / this.#config.timeStep);
    for (let i = 0; i < steps; i++) {
      this.#step();
    }

    const result: SimulationResult = {
      config: this.#config,
      modelParams: this.#modelParams,
      pidParams: this.#pidParams,
      data: this.#data
    };
    this.emit('completed', result);
    return result;
  }

  #initializeSimulation(): void {
    this.#currentTime = 0;
    this.#processVariable = 0;
    this.#data = [];
    this.#controlBuffer = Array(this.#controlBuffer.length).fill(0);
    this.#integralSum = 0;
    this.#prevError = 0;
    this.#prevDerivative = 0;
  }

  #step(): void {
    const setpoint = this.#currentTime >= 0 ? this.#config.stepAmplitude : 0;
    const error = setpoint - this.#processVariable;

    const controlOutput = this.#computePIDOutput(error);
    this.#updateControlBuffer(controlOutput);

    const delayedControl = this.#controlBuffer[0];
    const nextPV = this.#computeNextProcessVariable(delayedControl);
    this.#applyNoise(nextPV);

    const dataPoint: SimulationPoint = {
      time: this.#currentTime,
      processVariable: this.#processVariable,
      setpoint: setpoint,
      controlOutput: controlOutput,
      error: error
    };

    this.#data.push(dataPoint);
    this.#currentTime += this.#config.timeStep;
    this.emit('data', dataPoint);
  }

  #computePIDOutput(error: number): number {
    const { Kp, Ti, Td, alpha = 0.1 } = this.#pidParams;
    const dt = this.#config.timeStep;

    if (Ti > 0) {
      this.#integralSum += error * dt;
    }

    const integralTerm = Ti > 0 ? (this.#integralSum / Ti) : 0;
    const derivative = (error - this.#prevError) / dt;
    const filteredDerivative = alpha * this.#prevDerivative + (1 - alpha) * derivative;

    this.#prevError = error;
    this.#prevDerivative = filteredDerivative;

    return Kp * (error + integralTerm + Td * filteredDerivative);
  }

  #updateControlBuffer(value: number): void {
    this.#controlBuffer.pop();
    this.#controlBuffer.unshift(value);
  }

  #computeNextProcessVariable(controlOutput: number): number {
    const { K, T, Ts } = this.#modelParams;
    const dPV = (K * controlOutput - this.#processVariable) / T;
    return this.#processVariable + dPV * Ts;
  }

  #applyNoise(pv: number): void {
    if (!this.#config.noise) {
      this.#processVariable = pv;
      return;
    }

    const noise = this.#config.noise.type === NoiseType.Gaussian
      ? this.#gaussianNoise()
      : (Math.random() * 2 - 1) * this.#config.noise.amplitude;

    this.#processVariable = pv + noise;
  }

  #gaussianNoise(): number {
    let u = 0, v = 0;
    while(u === 0) u = Math.random();
    while(v === 0) v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * (this.#config.noise?.amplitude ?? 0);
  }
}