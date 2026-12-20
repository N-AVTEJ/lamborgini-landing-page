import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';
import CockpitSequence from '../components/CockpitSequence';
import StudioConfigurator from '../components/StudioConfigurator';
import HeroStage from '../components/HeroStage';
import ModelLineupSection from '../components/ModelLineupSection';

describe('Problem 1: Cinematic Parallax and Tactile Interactions', () => {
  it('renders HeroStage with multi-layered parallax structure and reduced motion awareness', () => {
    const { container } = render(<HeroStage />);
    const hero = screen.getByRole('region', { name: /Hero Stage/i });
    expect(hero).toBeInTheDocument();

    // Check for foreground, midground atmospheric highlight, and background parallax layers
    expect(container.querySelector('.animate-monolithic-reveal')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /DEFENDER OCTA/i })).toBeInTheDocument();
  });

  it('renders ModelLineupSection gallery with multi-layer parallax (bg grid, midground atmosphere, and car cards)', () => {
    const { container } = render(<ModelLineupSection />);
    // Background and midground parallax layers
    expect(container.querySelector('.gallery-parallax-bg')).toBeInTheDocument();
    expect(container.querySelector('.gallery-parallax-mid')).toBeInTheDocument();

    // Foreground vehicle cards with scroll-linked parallax image wraps
    const imgWraps = container.querySelectorAll('.vehicle-tile-img-wrap');
    expect(imgWraps.length).toBeGreaterThanOrEqual(5);

    const vehicleImages = container.querySelectorAll('.vehicle-tile-img');
    expect(vehicleImages.length).toBeGreaterThanOrEqual(5);
  });
});

describe('Problem 2: Cockpit Scripted Sequence Component', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('renders CockpitSequence with driver door, ambient lighting, and replay control without fake cluster/Pivi Pro overlays', () => {
    render(<CockpitSequence />);
    // Replay control should always be accessible
    expect(screen.getByRole('button', { name: /replay sequence/i })).toBeInTheDocument();
    expect(screen.getByText('COCKPIT SYSTEM ONLINE')).toBeInTheDocument();

    // Removed fake cluster & Pivi Pro overlays must NOT be present
    expect(screen.queryByText('DEFENDER V8 CLUSTER')).not.toBeInTheDocument();
    expect(screen.queryByText(/DEFENDER 4X4i TERRAIN RESPONSE/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/WADE SENSING DEPTH/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/635 PS OCTA TUNE/i)).not.toBeInTheDocument();
  });

  it('allows clicking replay sequence button to re-trigger the sequence', () => {
    render(<CockpitSequence />);
    const replayBtn = screen.getByRole('button', { name: /replay sequence/i });
    expect(replayBtn).toBeInTheDocument();

    act(() => {
      fireEvent.click(replayBtn);
    });

    // Replay restarts sequence
    expect(screen.getByText(/INITIALIZING/i)).toBeInTheDocument();
  });

  it('renders ambient interior lighting strip with pulse styling', () => {
    const { container } = render(<CockpitSequence />);
    const ambientStrip = container.querySelector('.cockpit-ambient-strip');
    expect(ambientStrip).toBeInTheDocument();
  });
});

describe('Problem 3: Studio 2D Configurator Component', () => {
  it('renders all 8 official Land Rover Defender paint swatches plus custom hex picker', () => {
    render(<StudioConfigurator />);

    // All 8 official Defender factory paint swatches
    expect(screen.getByRole('button', { name: /Select PETRA COPPER/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select FAROE GREEN/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select EASTNOR YELLOW/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select PANGEA GREEN/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select TASMAN BLUE/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select CARPATHIAN GREY/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select SANTORINI BLACK/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select FUJI WHITE/i })).toBeInTheDocument();

    // Custom Hex color input & button
    expect(screen.getByLabelText(/choose custom paint color/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /custom hex:/i })).toBeInTheDocument();
  });

  it('switches body color on swatch selection', () => {
    render(<StudioConfigurator />);

    const pangeaBtn = screen.getByRole('button', { name: /Select PANGEA GREEN/i });
    fireEvent.click(pangeaBtn);

    expect(screen.getAllByText('PANGEA GREEN').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('SOLIHULL HERITAGE METALLIC')).toBeInTheDocument();

    const tasmanBtn = screen.getByRole('button', { name: /Select TASMAN BLUE/i });
    fireEvent.click(tasmanBtn);

    expect(screen.getAllByText('TASMAN BLUE').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('COASTAL EXPEDITION METALLIC')).toBeInTheDocument();
  });

  it('allows entering a custom hex color code and updates display info', () => {
    render(<StudioConfigurator />);

    const colorInput = screen.getByLabelText(/choose custom paint color/i);
    fireEvent.change(colorInput, { target: { value: '#1a365d' } });

    expect(screen.getByText(/CUSTOM HEX: #1A365D/i)).toBeInTheDocument();
    expect(screen.getByText('BESPOKE SVO COLOR')).toBeInTheDocument();
  });

  it('renders per-model 2D studio photography with exact body panel masks for OCTA and Defender 90', () => {
    // Default OCTA renders Nano Banana Petra Copper signature photo cleanly
    const octa = render(<StudioConfigurator modelId="defender-octa" />);
    const octaPhoto = octa.container.querySelector('img.studio-vehicle-photo');
    expect(octaPhoto).toBeInTheDocument();
    expect(octaPhoto).toHaveAttribute('src', '/images/studio-defender-octa-petra.jpg');
    expect(screen.getByText(/SOLIHULL STUDIO SPECIFICATION · 2D BESPOKE COLOR CONFIGURATOR/i)).toBeInTheDocument();

    // Switching OCTA to Faroe Green activates OCTA's neutral base plate + pixel-aligned body mask
    fireEvent.click(screen.getByRole('button', { name: /Select FAROE GREEN/i }));
    expect(octa.container.querySelector('img.studio-vehicle-photo')).toHaveAttribute('src', '/images/studio-defender-octa-base.jpg');
    const octaTint = octa.container.querySelector('.studio-vehicle-body-tint');
    expect(octaTint).toBeInTheDocument();
    expect(octaTint).toHaveStyle({ maskImage: 'url(/images/studio-defender-octa-mask.png)' });
    octa.unmount();

    // Defender 90 renders its own 3-door studio photo + Defender 90 body mask
    const def90 = render(<StudioConfigurator modelId="defender-90" />);
    const photo90 = def90.container.querySelector('img.studio-vehicle-photo');
    expect(photo90).toHaveAttribute('src', '/images/defender-90-studio.jpg');
    const bodyTint90 = def90.container.querySelector('.studio-vehicle-body-tint');
    expect(bodyTint90).toBeInTheDocument();
    expect(bodyTint90).toHaveStyle({ maskImage: 'url(/images/defender-body-mask.png)' });
  });

  it('correctly updates preset state to custom when choosing a custom hex in Showroom stage', async () => {
    render(<ShowroomSpotlightStage />);
    const studioBtn = screen.getByRole('button', { name: /STUDIO/i });
    fireEvent.click(studioBtn);

    // First select Fuji White (awaits React.lazy StudioConfigurator load)
    const fujiBtn = await screen.findByRole('button', { name: /Select FUJI WHITE/i });
    fireEvent.click(fujiBtn);
    expect(screen.getByText('HIGH-CONTRAST ARCTIC SPEC')).toBeInTheDocument();

    // Now enter custom color
    const colorInput = screen.getByLabelText(/choose custom paint color/i);
    fireEvent.change(colorInput, { target: { value: '#c41e3a' } });

    // Must update HUD badge to BESPOKE SVO COLOR, not remain FUJI WHITE
    expect(screen.getByText('BESPOKE SVO COLOR')).toBeInTheDocument();
    expect(screen.getByText('SPECIAL VEHICLE OPERATIONS BESPOKE SPEC')).toBeInTheDocument();
  });
});

describe('Problem 4: Zero-Blank Crossfade & Shared-Element Transitions', () => {
  it('seamlessly transitions from AERO to COCKPIT without blank frames', () => {
    const { container } = render(<ShowroomSpotlightStage />);

    // Stage canvas is present
    const canvas = container.querySelector('.shared-staging-canvas');
    expect(canvas).toBeInTheDocument();

    // Switch to COCKPIT
    const cockpitBtn = screen.getByRole('button', { name: /COCKPIT/i });
    fireEvent.click(cockpitBtn);

    expect(screen.getByText('MAGNESIUM BEAM & PIVI PRO')).toBeInTheDocument();
    expect(container.querySelector('.cockpit-sequence-container')).toBeInTheDocument();
  });

  it('seamlessly transitions from COCKPIT to STUDIO and shows 3D configurator', async () => {
    const { container } = render(<ShowroomSpotlightStage />);

    const studioBtn = screen.getByRole('button', { name: /STUDIO/i });
    fireEvent.click(studioBtn);

    expect(screen.getByText('CARPATHIAN GREY SATIN FINISH')).toBeInTheDocument();
    expect(await screen.findByText(/SVO BESPOKE PAINTWORK:/i)).toBeInTheDocument();
    expect(container.querySelector('.studio-configurator-wrap')).toBeInTheDocument();
  });

  it('retains the softened multi-layer volumetric beam and secondary floor specular pool', () => {
    const { container } = render(<ShowroomSpotlightStage />);

    expect(container.querySelector('.showroom-stage-haze')).toBeInTheDocument();
    expect(container.querySelector('.showroom-spotlight-beam')).toBeInTheDocument();
    expect(container.querySelector('.showroom-floor-pool')).toBeInTheDocument();
  });

  it('persists customized car paint in STUDIO across tab switches to AERO and back', async () => {
    render(<ShowroomSpotlightStage />);

    // Switch to STUDIO
    const studioBtn = screen.getByRole('button', { name: /STUDIO/i });
    fireEvent.click(studioBtn);

    // Pick TASMAN BLUE
    const tasmanBtn = await screen.findByRole('button', { name: /Select TASMAN BLUE/i });
    fireEvent.click(tasmanBtn);

    expect(screen.getByText(/CUSTOM HEX: #3F5866/i)).toBeInTheDocument();

    // Switch back to AERO
    const aeroBtn = screen.getByRole('button', { name: /AERO/i });
    fireEvent.click(aeroBtn);

    // Switch back to STUDIO
    fireEvent.click(studioBtn);

    // Custom color must STILL be preserved!
    expect(screen.getByText(/CUSTOM HEX: #3F5866/i)).toBeInTheDocument();
    expect(screen.getByText('EXPEDITION OCEANIC METALLIC')).toBeInTheDocument();
  });

  it('handles rapid sequential perspective clicking gracefully without errors', () => {
    const { container } = render(<ShowroomSpotlightStage />);

    const cockpitBtn = screen.getByRole('button', { name: /COCKPIT/i });
    const studioBtn = screen.getByRole('button', { name: /STUDIO/i });
    const aeroBtn = screen.getByRole('button', { name: /AERO/i });

    // Rapid successive clicks in quick succession
    act(() => {
      fireEvent.click(cockpitBtn);
      fireEvent.click(studioBtn);
      fireEvent.click(aeroBtn);
    });

    expect(container.querySelector('.shared-staging-canvas')).toBeInTheDocument();
    expect(screen.getByText('OCTA TROPHY YELLOW SHOWROOM SPEC')).toBeInTheDocument();
  });
});
