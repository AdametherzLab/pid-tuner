import type { FOPDTModelParams } from './types';

export class FOPDTModel {
  private readonly K: number;
  private readonly T: number;
  private readonly L: number;
  private readonly Ts: number;
  private readonly bufferSize: number;
  private buffer: number[];
  private currentPV: number;

  constructor(params: FOPDTModelParams, initialCV: number = 0) {
    this.K = params.K;
    this.T = params.T;
    this.L = params.L;
    this.Ts = params.Ts;
    this.bufferSize = Math.ceil(this.L / this.Ts);
    
    this.buffer = Array(Math.max(0, this.bufferSize)).fill(initialCV);
    this.currentPV = 0;
  }

  update(cv: number): number {
    let delayedCV: number;
    
    if (this.bufferSize > 0) {
      this.buffer.push(cv);
      while (this.buffer.length > this.bufferSize) {
        this.buffer.shift();
      }
      delayedCV = this.buffer[0];
    } else {
      delayedCV = cv;
    }

    const dPVdt = (this.K * delayedCV - this.currentPV) / this.T;
    this.currentPV += dPVdt * this.Ts;

    return this.currentPV;
  }

  reset(initialCV: number = 0): void {
    this.buffer = Array(Math.max(0, this.bufferSize)).fill(initialCV);
    this.currentPV = 0;
  }

  getCurrentPV(): number {
    return this.currentPV;
  }
}