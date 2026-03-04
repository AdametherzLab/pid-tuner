import { type FOPDTModelParams, type PIDParams, ZieglerNicholsType, type LambdaTuneParams } from './types.js';

export function zieglerNichols(method: ZieglerNicholsType, model: FOPDTModelParams): PIDParams {
  if (method === ZieglerNicholsType.ClosedLoop) {
    throw new Error('Closed-loop Ziegler-Nichols requires oscillation data and cannot be calculated from FOPDT parameters');
  }

  const { K, T, L } = model;

  if (K <= 0 || T <= 0 || L <= 0) {
    throw new Error('Invalid FOPDT parameters: K, T, L must be positive numbers');
  }

  const Kp = (1.2 * T) / (K * L);
  const Ti = 2 * L;
  const Td = 0.5 * L;

  return { Kp, Ti, Td, alpha: 0.1 };
}

export function cohenCoon(model: FOPDTModelParams): PIDParams {
  const { K, T, L } = model;

  if (K <= 0 || T <= 0 || L <= 0) {
    throw new Error('Invalid FOPDT parameters: K, T, L must be positive numbers');
  }

  const ratio = L / T;
  const Kp = (1.35 / K) * (T / L) * (1 + 0.184 * ratio);
  const Ti = (2.5 * L * (1 + 0.184 * ratio)) / (1 + 0.611 * ratio);
  const Td = (0.37 * L) / (1 + 0.184 * ratio);

  return { Kp, Ti, Td, alpha: 0.1 };
}

export function lambdaTuning(model: FOPDTModelParams, params: LambdaTuneParams): PIDParams {
  const { lambda } = params;
  const { K, T, L } = model;

  if (K <= 0 || T <= 0 || L <= 0) {
    throw new Error('Invalid FOPDT parameters: K, T, L must be positive numbers');
  }
  if (lambda <= 0) {
    throw new Error('Lambda must be a positive number');
  }

  const Kp = T / (K * (lambda + L));
  const Ti = T;
  const Td = 0;

  return { Kp, Ti, Td, alpha: undefined };
}