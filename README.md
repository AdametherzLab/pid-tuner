# 🔥 PID Tuner - Process Control Tuning Simulator with Auto-Tune Magic

**Tame wild processes and master control loops with this interactive PID tuning playground!** 🎚️⚡ Simulate step responses, dial in parameters, and let auto-tune algorithms do the heavy lifting. Perfect for control nerds and curious coders alike. 🤖

## 🚀 Features
- First-Order Plus Dead Time (FOPDT) process modeling
- Ziegler-Nichols, Cohen-Coon & Lambda auto-tuning methods
- Real-time simulation with configurable noise profiles
- Event-driven architecture with progress updates
- Battle-tested TypeScript core with zero dependencies

## 📦 Installation
```bash
# Using Bun (recommended)
bun add pid-tuner

# Using npm
npm install pid-tuner
```

## 🧪 Quick Start - Auto-Tune in 30 Seconds
```typescript
// REMOVED external import: import { FOPDTModel, Simulator, zieglerNichols, ZieglerNicholsType } from 'pid-tuner';

// Create a grumpy chemical reactor process
const reactor = new FOPDTModel({
  K: 1.8,   // Gain
  tau: 4.2, // Time constant (minutes)
  theta: 1  // Dead time (minutes)
});

// Let Ziegler-Nichols work its magic 🔮
const pidParams = zieglerNichols(ZieglerNicholsType.Classic, reactor.params);

// Set up simulator with aggressive tuning
const simulator = new Simulator({
  process: reactor,
  pid: pidParams,
  setpoint: 75,  // Target temperature (°C)
  duration: 30   // Simulation time (minutes)
});

// Run closed-loop simulation and watch the drama unfold! 🍿
simulator
  .on('data', (point) => console.log(`Time: ${point.t.toFixed(1)}min | Temp: ${point.value.toFixed(1)}°C`))
  .on('complete', (results) => console.log('Settled at:', results.finalValue.toFixed(1), '°C'))
  .run();
```

## 📖 API Cheat Sheet

### 🔧 FOPDTModel (Process Modeling)
```typescript
new FOPDTModel({ K: 2.5, tau: 3.0, theta: 0.5 });
```
- `K`: Process gain (unit output/unit input)
- `tau`: Time constant (time units)
- `theta`: Dead time (time units)

### 🎛 Auto-Tune Methods
```typescript
// Ziegler-Nichols (Classic or Pessen)
zieglerNichols(ZieglerNicholsType.Classic, modelParams);

// Cohen-Coon (legendary for slow processes)
cohenCoon(modelParams);

// Lambda Tuning (smooth operator)
lambdaTuning(modelParams, { lambda: 2.0 });
```

### 🕹 Simulator Configuration
```typescript
new Simulator({
  process: FOPDTModel instance,
  pid: PIDParams,
  setpoint: number,
  duration: number,
  noise?: {
    type: NoiseType.White|Pink|Brownian,
    intensity: 0.01 // 0-1
  }
});
```

### ⚡ Real-Time Events
- `data`: Streams SimulationPoint { t: number, value: number }
- `complete`: Returns SimulationResult with full dataset and metrics
- `error`: Handle simulation explosions 💥

## 🤝 Contributing
Found a bug? Have a spicy tuning algorithm? Let's rock!  
1. Fork & clone the repo  
2. `bun install` to get cooking  
3. Add tests for new features  
4. Submit PR with a groovy description  
*(Please open an issue first for major changes)*

## 📄 License
MIT Licensed - Steal this code responsibly 😎  
Made with ❤️ by process control enthusiasts