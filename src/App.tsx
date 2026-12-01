import { CertificateScreen } from './components/CertificateScreen';
import { CoverScreen } from './components/CoverScreen';
import { InspectionReport } from './components/InspectionReport';
import { Level1StaffCheck } from './components/levels/Level1StaffCheck';
import { Level2KitchenAudit } from './components/levels/Level2KitchenAudit';
import { Level3StorageAudit } from './components/levels/Level3StorageAudit';
import { MissionHub } from './components/MissionHub';
import { OverlayManager } from './components/ui/OverlayManager';
import { TopNavBar } from './components/ui/TopNavBar';
import { useGameStore } from './store/useGameStore';

export function App() {
  const currentStage = useGameStore((s) => s.currentStage);

  return (
    <div className="min-h-screen bg-pptx-canvas text-pptx-ink">
      <TopNavBar />

      <main>
        {currentStage === 'cover' && <CoverScreen />}
        {currentStage === 'hub' && <MissionHub />}
        {currentStage === 'level1' && <Level1StaffCheck />}
        {currentStage === 'level2' && <Level2KitchenAudit />}
        {currentStage === 'level3' && <Level3StorageAudit />}
        {currentStage === 'report' && <InspectionReport />}
        {currentStage === 'certificate' && <CertificateScreen />}
      </main>

      <OverlayManager />
    </div>
  );
}

export default App;
