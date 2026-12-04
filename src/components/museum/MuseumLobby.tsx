import { GuidedTour } from './GuidedTour';
import { MuseumStage, StageModeSwitch } from './MuseumStage';
import { YearPanel } from './YearPanel';
import '../../styles/museum.css';

/**
 * The museum view: the 3D corridor (or 2D gallery) as backdrop, the year panel with the plaques,
 * the guided tour when it runs. One visually hidden h1 for the page.
 */
export function MuseumLobby() {
  return (
    <div className="museum">
      <h1 className="visually-hidden">Le musée NEXUS 0646</h1>
      <MuseumStage />
      <StageModeSwitch />
      <YearPanel />
      <GuidedTour />
    </div>
  );
}
