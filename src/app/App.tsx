import { useEffect } from 'react';
import { SolarSystemCanvas } from '@/scene/SolarSystemCanvas';
import { IntroScreen } from '@/components/IntroScreen';
import { TopNavBar } from '@/components/TopNavBar';
import { BottomControlDock } from '@/components/BottomControlDock';
import { SettingsAndModals } from '@/components/SettingsAndModals';
import { PhotoLightboxModal } from '@/components/PhotoLightboxModal';
import { LeftExplorerDrawer } from '@/features/explorer/LeftExplorerDrawer';
import { SearchModal } from '@/features/explorer/SearchModal';
import { PlanetInfoPanel } from '@/features/explorer/PlanetInfoPanel';
import { ComparisonPanel } from '@/features/comparison/ComparisonPanel';
import { useCosmosStore } from '@/stores/useCosmosStore';

export function App() {
  const language = useCosmosStore((s) => s.language);
  const fontScale = useCosmosStore((s) => s.fontScale);
  const cinematicMode = useCosmosStore((s) => s.cinematicMode);
  const photoMode = useCosmosStore((s) => s.photoMode);
  const photoHideHud = useCosmosStore((s) => s.photoHideHud);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.style.setProperty('--cosmos-font-scale', String(fontScale));
  }, [fontScale]);

  const hideMainHud = cinematicMode || (photoMode && photoHideHud);

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-cosmos-void text-slate-100">
      {/* Real-time 3D WebGL Universe Viewport */}
      <SolarSystemCanvas />

      {/* Main Glassmorphic HUD */}
      {!hideMainHud && !photoMode && (
        <>
          <TopNavBar />
          <LeftExplorerDrawer />
          <PlanetInfoPanel />
          <ComparisonPanel />
        </>
      )}

      <BottomControlDock />
      <SearchModal />
      <SettingsAndModals />
      <PhotoLightboxModal />
      <IntroScreen />
    </main>
  );
}
