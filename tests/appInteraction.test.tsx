import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '@/app/App';
import { useCosmosStore } from '@/stores/useCosmosStore';

describe('COSMOS UI Integration & Fallback Flow', () => {
  beforeEach(() => {
    localStorage.clear();
    useCosmosStore.setState({
      introVisible: true,
      language: 'tr',
      selectedBodyId: 'earth',
      infoPanelOpen: false,
      scaleMode: 'educational',
      settingsModalOpen: false,
      searchModalOpen: false,
    });
  });

  it('renders Intro Screen in Turkish, starts at 1x Live speed on launch & collective orbit, and renders 2D fallback cleanly', () => {
    render(<App />);

    expect(useCosmosStore.getState().timeSpeed).toBe(1);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/Evreni daha önce hiç görmediğin şekilde keşfet/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('intro-start-explore'));

    // Intro closes, 1x Live speed stays active, Earth Info Panel opens
    expect(useCosmosStore.getState().timeSpeed).toBe(1);
    expect(screen.getByTestId('cosmos-2d-fallback')).toBeInTheDocument();
    expect(screen.getByTestId('planet-info-panel')).toBeInTheDocument();

    // Collective Orbit View also launches at 1x Live speed
    useCosmosStore.getState().setTimeSpeed(2_592_000);
    fireEvent.click(screen.getByTestId('nav-collective-orbit-btn'));
    expect(useCosmosStore.getState().timeSpeed).toBe(1);
    expect(useCosmosStore.getState().selectedBodyId).toBeNull();

    useCosmosStore.getState().setTimeSpeed(15_778_800);
    fireEvent.click(screen.getByTestId('dock-collective-orbit-btn'));
    expect(useCosmosStore.getState().timeSpeed).toBe(1);
  });

  it('supports bilingual search (Saturn / Satürn) and opens target Info Panel tabs', () => {
    useCosmosStore.setState({ introVisible: false });
    render(<App />);

    fireEvent.click(screen.getByTestId('open-search-btn'));
    const input = screen.getByTestId('search-modal-input');
    fireEvent.change(input, { target: { value: 'Saturn' } });

    const saturnResult = screen.getByTestId('search-result-saturn');
    fireEvent.click(saturnResult);

    expect(useCosmosStore.getState().selectedBodyId).toBe('saturn');
    expect(screen.getByTestId('planet-info-panel')).toBeInTheDocument();

    // Switch through scientific tabs
    fireEvent.click(screen.getByTestId('info-tab-interior'));
    expect(screen.getByText(/Teorik İç Yapı Modeli/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('info-tab-moons'));
    expect(screen.getByText('Titan')).toBeInTheDocument();
    expect(screen.getByText('Enceladus')).toBeInTheDocument();

    // Verify NASA Photo Gallery tab & Fullscreen Lightbox
    fireEvent.click(screen.getByTestId('info-tab-photos'));
    expect(screen.getByTestId('photos-gallery-list')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('info-tab-overview'));
    fireEvent.click(screen.getByTestId('overview-hero-photo-btn'));
    expect(screen.getByTestId('photo-lightbox-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('close-lightbox-btn'));
  });

  it('switches to Comparison & Weight Calculator mode and persists user preferences', () => {
    useCosmosStore.setState({ introVisible: false });
    render(<App />);

    fireEvent.click(screen.getByTestId('nav-compare-btn'));
    expect(screen.getByTestId('comparison-panel')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('weight-tool-tab'));
    const massInput = screen.getByTestId('mass-input-kg') as HTMLInputElement;
    fireEvent.change(massInput, { target: { value: '80' } });
    expect(useCosmosStore.getState().userMassKg).toBe(80);

    // Open Settings and change quality preset -> persisted in localStorage
    fireEvent.click(screen.getByTestId('open-settings-btn'));
    expect(screen.getByTestId('settings-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('quality-preset-ultra'));

    expect(useCosmosStore.getState().qualityPreset).toBe('ultra');
    const savedRaw = localStorage.getItem('cosmos.preferences.v1');
    expect(savedRaw).toContain('"qualityPreset":"ultra"');
  });
});
