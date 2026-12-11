import type { FC } from 'react'
import { MyelinSim } from '../sims/myelin/MyelinSim'
import { ThresholdSim } from '../sims/threshold/ThresholdSim'
import { FlatMapSim } from '../sims/flatmap/FlatMapSim'
import { LesionSim } from '../sims/lesion/LesionSim'
import { ArterySim } from '../sims/artery/ArterySim'
import { WeberSim } from '../sims/weber/WeberSim'
import { FocusSim } from '../sims/focus/FocusSim'
import { FieldsSim } from '../sims/fields/FieldsSim'
import { CochleaSim } from '../sims/cochlea/CochleaSim'
import { ForksSim } from '../sims/forks/ForksSim'
import { ChairSim } from '../sims/chair/ChairSim'
import { VorSim } from '../sims/vor/VorSim'
import { RecruitSim } from '../sims/recruit/RecruitSim'
import { HammerSim } from '../sims/hammer/HammerSim'
import { PrismSim } from '../sims/prism/PrismSim'
import { ReachSim } from '../sims/reach/ReachSim'
import { SwitchSim } from '../sims/switch/SwitchSim'
import { ThermostatSim } from '../sims/thermostat/ThermostatSim'
import { TickleSim } from '../sims/tickle/TickleSim'
import { UnfoldingSim } from '../sims/unfolding/UnfoldingSim'
import type { SimProps } from './types'

export type { SimProps } from './types'

/** Simulations by id. */
export const SIMS: Record<string, { Component: FC<SimProps> }> = {
  threshold: { Component: ThresholdSim },
  myelin: { Component: MyelinSim },
  unfolding: { Component: UnfoldingSim },
  flatmap: { Component: FlatMapSim },
  lesion: { Component: LesionSim },
  artery: { Component: ArterySim },
  weber: { Component: WeberSim },
  focus: { Component: FocusSim },
  fields: { Component: FieldsSim },
  cochlea: { Component: CochleaSim },
  forks: { Component: ForksSim },
  chair: { Component: ChairSim },
  vor: { Component: VorSim },
  recruit: { Component: RecruitSim },
  hammer: { Component: HammerSim },
  reach: { Component: ReachSim },
  tickle: { Component: TickleSim },
  prism: { Component: PrismSim },
  switch: { Component: SwitchSim },
  thermostat: { Component: ThermostatSim },
}
