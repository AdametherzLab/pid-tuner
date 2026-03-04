import type { EventEmitter } from 'events';

export interface FOPDTModelParams {
  readonly K: number;   // Process gain
  readonly T: number;   // Time constant (seconds)
  readonly L: number;   // Dead time (seconds)
  readonly Ts: number;  // Sample time (seconds)
}

export interface PIDParams {
  readonly Kp: number;  // Proportional gain
  readonly Ti: number;  // Integral time (seconds)
  readonly Td: number;  // Derivative time (seconds)
  readonly alpha?: number; // Derivative filter coefficient (0-1)
}

export interface SimulationConfig {
  readonly duration: number;   // Simulation duration (seconds)
  readonly timeStep: number;   // Simulation time step (seconds)
  readonly stepAmplitude: number; // Step input change amplitude
  readonly noise?: NoiseConfig;
}

export interface NoiseConfig {
  readonly amplitude: number;  // Maximum noise amplitude
  readonly type: NoiseType;
}

export enum NoiseType {
  Gaussian = 'gaussian',
  Uniform = 'uniform',
}

export interface SimulationPoint {
  readonly time: number;
  readonly processVariable: number;
  readonly setpoint: number;
  readonly controlOutput: number;
  readonly error: number;
}

export interface SimulationResult {
  readonly config: SimulationConfig;
  readonly modelParams: FOPDTModelParams;
  readonly pidParams: PIDParams;
  readonly data: SimulationPoint[];
}

export interface AutoTuneResult {
  readonly method: string;
  readonly pidParams: PIDParams;
  readonly timestamp: Date;
  readonly metrics?: {
    readonly overshoot?: number;
    readonly settlingTime?: number;
    readonly ise?: number; // Integral squared error
  };
}

export enum ZieglerNicholsType {
  OpenLoop = 'open-loop',
  ClosedLoop = 'closed-loop',
}

export interface LambdaTuneParams {
  readonly lambda: number; // Desired closed-loop time constant
}

export type TuningMethodParams =
  | { readonly method: 'ziegler-nichols'; type: ZieglerNicholsType }
  | { readonly method: 'cohen-coon' }
  | { readonly method: 'lambda'; params: LambdaTuneParams };

export type SimulationEvent =
  | { type: 'start'; config: SimulationConfig }
  | { type: 'data'; point: SimulationPoint }
  | { type: 'complete'; result: SimulationResult }
  | { type: 'error'; error: Error };

export interface Simulator extends EventEmitter {
  on<T extends SimulationEvent['type']>(
    event: T,
    listener: (event: Extract<SimulationEvent, { type: T }>) => void
  ): this;
}