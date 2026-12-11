import { HomeostasisLoopArt } from './homeostasisLoop'
import { HYP_PIT_REGIONS, HypothalamusPituitaryArt } from './hypothalamusPituitary'
import { HeatBalanceArt } from './heatBalance'
import { FeverVsHeatstrokeArt } from './feverVsHeatstroke'
import { BreathingControlArt } from './breathingControl'
import { BladderControlArt } from './bladderControl'
import { SleepNightArt } from './sleepNight'
import { SleepClockArt } from './sleepClock'
import type { FC } from 'react'
import { ActionPotentialArt } from './actionPotential'
import { ArteriesArt } from './arteries'
import { BLEED_REGIONS, BleedsArt } from './bleeds'
import { EYE_REGIONS, EyeAnatomyArt } from './eyeAnatomy'
import { EAR_REGIONS, EarAnatomyArt } from './ear'
import { CochleaStripArt } from './cochleaStrip'
import { EAR_PATHWAY_REGIONS, EarPathwayArt } from './hearingPathway'
import { LABYRINTH_REGIONS, LabyrinthArt } from './labyrinth'
import { HairCellArt } from './hairCell'
import { MotorHierarchyArt } from './motorHierarchy'
import { MOTOR_PATH_REGIONS, MotorPathArt } from './motorPath'
import { CerebellumPartsArt } from './cerebellumParts'
import { PurkinjeCircuitArt } from './purkinjeCircuit'
import { DoubleCrossingArt } from './doubleCrossing'
import { EfferenceCopyArt } from './efferenceCopy'
import { CEREBELLUM_BACK_REGIONS, CerebellumBackArt } from './cerebellumBack'
import { BgBrakeArt } from './bgBrake'
import { BG_CIRCUIT_REGIONS, BgCircuitArt } from './bgCircuit'
import { BgPathwaysArt } from './bgPathways'
import { DopamineSignalArt } from './dopamineSignal'
import { TwoTremorsArt } from './twoTremors'
import { FibreTypesArt } from './fibreTypes'
import { MotorUnitsArt } from './motorUnits'
import { StretchReflexArt } from './stretchReflex'
import { GammaLoopArt } from './gammaLoop'
import { WalkingRhythmArt } from './walkingRhythm'
import { CanalPairArt } from './canalPair'
import { VorArcArt } from './vorArc'
import { NystagmusArt } from './nystagmus'
import { EyeMovementsArt } from './eyeMovements'
import { HearingLossArt } from './hearingLoss'
import { IllusionsArt } from './illusions'
import { PerceptionRoadArt } from './perceptionRoad'
import { RetinaLayersArt } from './retinaLayers'
import { ConeSensitivityArt } from './coneSensitivity'
import { EdgesArt } from './edges'
import { FieldPatternsArt } from './visualFields'
import { PATHWAY_REGIONS, VisualPathwayArt } from './visualPathway'
import { AUTONOMIC_REGIONS, AutonomicArt } from './autonomic'
import { CNS_PNS_REGIONS, CnsPnsArt } from './cnsPns'
import { CortexFoldingArt } from './cortexFolding'
import { CranialNervesArt } from './cranialNerves'
import { FlatMapArt } from './flatMap'
import { FOREBRAIN_TRACT_REGIONS, ForebrainTractsArt } from './forebrainTracts'
import { GliaArt } from './glia'
import { LanguageCircuitArt } from './languageCircuit'
import { LATERAL_REGIONS, LateralBrainArt } from './lateralBrain'
import { MeningesArt, MENINGES_REGIONS } from './meninges'
import { MembraneArt } from './membrane'
import { MyelinArt } from './myelin'
import { NerveArt } from './nerve'
import { NeuralTubeArt } from './neuralTube'
import { NEURON_REGIONS, NeuronArt } from './neuron'
import { NeuronTypesArt } from './neuronTypes'
import { ReceptorsArt } from './receptors'
import { SplitBrainArt } from './splitBrain'
import { SPINAL_LEVEL_REGIONS, SpinalLevelsArt } from './spinalLevels'
import { SynapseArt, SYNAPSE_REGIONS } from './synapse'
import { TERRITORY_REGIONS, TerritoriesTopArt, TerritoryViewsArt } from './territories'
import { TUBE_DEFECT_REGIONS, TubeDefectsArt } from './tubeDefects'
import { VesiclesArt } from './vesicles'

export type FigureProps = { onTap(regionId: string): void; highlight?: string; picked?: string }

/** Card illustrations by id. */
export const ILLUSTRATIONS: Record<string, FC> = {
  neuron: () => <NeuronArt labels />,
  'neuron-types': NeuronTypesArt,
  glia: GliaArt,
  myelin: MyelinArt,
  'cns-pns': () => <CnsPnsArt labels />,
  meninges: () => <MeningesArt labels />,
  nerve: NerveArt,
  membrane: MembraneArt,
  'action-potential': ActionPotentialArt,
  synapse: () => <SynapseArt labels />,
  receptors: ReceptorsArt,
  autonomic: () => <AutonomicArt labels />,
  'spinal-levels': () => <SpinalLevelsArt labels />,
  vesicles: () => <VesiclesArt labels />,
  'neural-tube': NeuralTubeArt,
  'tube-defects': () => <TubeDefectsArt labels />,
  'cortex-folding': CortexFoldingArt,
  'forebrain-tracts': () => <ForebrainTractsArt labels />,
  'flat-map': FlatMapArt,
  'cranial-nerves': CranialNervesArt,
  'split-brain': SplitBrainArt,
  'language-circuit': LanguageCircuitArt,
  'lateral-brain': () => <LateralBrainArt labels />,
  arteries: ArteriesArt,
  territories: () => <TerritoryViewsArt />,
  'territories-top': () => <TerritoriesTopArt labels />,
  bleeds: () => <BleedsArt labels />,
  'perception-road': PerceptionRoadArt,
  illusions: IllusionsArt,
  'eye-anatomy': () => <EyeAnatomyArt labels />,
  'visual-pathway': () => <VisualPathwayArt labels />,
  'retina-layers': RetinaLayersArt,
  'cone-sensitivity': ConeSensitivityArt,
  edges: EdgesArt,
  'visual-fields': FieldPatternsArt,
  'ear-anatomy': () => <EarAnatomyArt labels />,
  'cochlea-strip': CochleaStripArt,
  'ear-pathway': () => <EarPathwayArt labels />,
  'hearing-loss': HearingLossArt,
  labyrinth: () => <LabyrinthArt labels />,
  'hair-cell-direction': HairCellArt,
  'canal-pair': CanalPairArt,
  'vor-arc': VorArcArt,
  'nystagmus-trace': NystagmusArt,
  'eye-movements': EyeMovementsArt,
  'motor-hierarchy': MotorHierarchyArt,
  'motor-path': () => <MotorPathArt labels />,
  'cerebellum-parts': () => <CerebellumPartsArt labels />,
  'purkinje-circuit': () => <PurkinjeCircuitArt labels />,
  'double-crossing': () => <DoubleCrossingArt labels />,
  'efference-copy': () => <EfferenceCopyArt labels />,
  'cerebellum-back': () => <CerebellumBackArt labels />,
  'bg-brake': () => <BgBrakeArt labels />,
  'bg-anatomy': () => <BgCircuitArt labels />,
  'bg-pathways': () => <BgPathwaysArt labels />,
  'dopamine-signal': () => <DopamineSignalArt labels />,
  'two-tremors': () => <TwoTremorsArt labels />,
  'fibre-types': FibreTypesArt,
  'motor-units': MotorUnitsArt,
  'stretch-reflex': StretchReflexArt,
  'gamma-loop': GammaLoopArt,
  'walking-rhythm': WalkingRhythmArt,
  'homeostasis-loop': () => <HomeostasisLoopArt labels />,
  'hypothalamus-pituitary': () => <HypothalamusPituitaryArt labels />,
  'heat-balance': () => <HeatBalanceArt labels />,
  'fever-vs-heatstroke': () => <FeverVsHeatstrokeArt labels />,
  'breathing-control': () => <BreathingControlArt labels />,
  'bladder-control': () => <BladderControlArt labels />,
  'sleep-night': () => <SleepNightArt labels />,
  'sleep-clock': () => <SleepClockArt labels />,
}

/** Tappable figures by id, with the region ids a learner can tap. */
export const FIGURES: Record<string, { Component: FC<FigureProps>; regions: string[] }> = {
  neuron: { Component: (p) => <NeuronArt onTap={p.onTap} picked={p.picked} />, regions: NEURON_REGIONS },
  'cns-pns': { Component: (p) => <CnsPnsArt onTap={p.onTap} picked={p.picked} />, regions: CNS_PNS_REGIONS },
  meninges: { Component: (p) => <MeningesArt onTap={p.onTap} picked={p.picked} />, regions: MENINGES_REGIONS },
  'forebrain-tracts': { Component: (p) => <ForebrainTractsArt onTap={p.onTap} picked={p.picked} />, regions: FOREBRAIN_TRACT_REGIONS },
  'lateral-brain': { Component: (p) => <LateralBrainArt onTap={p.onTap} picked={p.picked} />, regions: LATERAL_REGIONS },
  'tube-defects': { Component: (p) => <TubeDefectsArt onTap={p.onTap} picked={p.picked} />, regions: TUBE_DEFECT_REGIONS },
  synapse: { Component: (p) => <SynapseArt onTap={p.onTap} picked={p.picked} />, regions: SYNAPSE_REGIONS },
  autonomic: { Component: (p) => <AutonomicArt onTap={p.onTap} picked={p.picked} />, regions: AUTONOMIC_REGIONS },
  'spinal-levels': { Component: (p) => <SpinalLevelsArt onTap={p.onTap} picked={p.picked} />, regions: SPINAL_LEVEL_REGIONS },
  'territories-top': { Component: (p) => <TerritoriesTopArt onTap={p.onTap} picked={p.picked} />, regions: TERRITORY_REGIONS },
  bleeds: { Component: (p) => <BleedsArt onTap={p.onTap} picked={p.picked} />, regions: BLEED_REGIONS },
  'eye-anatomy': { Component: (p) => <EyeAnatomyArt onTap={p.onTap} picked={p.picked} />, regions: EYE_REGIONS },
  'visual-pathway': { Component: (p) => <VisualPathwayArt onTap={p.onTap} picked={p.picked} />, regions: PATHWAY_REGIONS },
  'ear-anatomy': { Component: (p) => <EarAnatomyArt onTap={p.onTap} picked={p.picked} />, regions: EAR_REGIONS },
  'ear-pathway': { Component: (p) => <EarPathwayArt onTap={p.onTap} picked={p.picked} sideLabels />, regions: EAR_PATHWAY_REGIONS },
  labyrinth: { Component: (p) => <LabyrinthArt onTap={p.onTap} picked={p.picked} />, regions: LABYRINTH_REGIONS },
  'motor-path': { Component: (p) => <MotorPathArt onTap={p.onTap} picked={p.picked} />, regions: MOTOR_PATH_REGIONS },
  'cerebellum-back': { Component: (p) => <CerebellumBackArt onTap={p.onTap} picked={p.picked} />, regions: CEREBELLUM_BACK_REGIONS },
  'bg-circuit': { Component: (p) => <BgCircuitArt onTap={p.onTap} picked={p.picked} />, regions: BG_CIRCUIT_REGIONS },
  'hypothalamus-pituitary': { Component: (p) => <HypothalamusPituitaryArt onTap={p.onTap} picked={p.picked} />, regions: HYP_PIT_REGIONS },
}
