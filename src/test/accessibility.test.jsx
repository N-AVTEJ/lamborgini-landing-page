import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import fs from 'fs';
import path from 'path';

import App from '../App';
import Navbar from '../components/Navbar';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';

describe('Phase 2 Accessibility (WCAG 2.1 AA)', () => {
  describe('Task A & B: Focus visibility & contrast CSS contract', () => {
    const css = fs.readFileSync(path.resolve(__dirname, '../index.css'), 'utf8');

    it('removes global button outline:none and defines unified :focus-visible ring', () => {
      expect(css).not.toMatch(/button\s*\{[^}]*outline:\s*none/i);
      expect(css).toContain(':focus-visible');
      expect(css).toContain('outline: var(--focus-ring-width) solid var(--focus-ring-color)');
    });

    it('uses high-contrast pure black text on Giallo Vivo CTAs and surface-aware steel-mid tokens', () => {
      expect(css).toMatch(/\.btn-giallo\s*\{[^}]*color:\s*var\(--color-pure-black\)/s);
      expect(css).toMatch(/body\s*\{[^}]*--color-steel-mid:\s*#a3a3a3/s);
      expect(css).toMatch(/\.surface-canvas\s*\{[^}]*--color-steel-mid:\s*#595959/s);
    });
  });

  describe('Task C: Modal focus traps, focus restoration & semantic search results', () => {
    it('traps Tab/Shift+Tab inside Menu dialog and restores focus to MENU trigger on Escape', async () => {
      render(<Navbar />);
      const menuBtn = screen.getByRole('button', { name: /toggle navigation menu/i });
      menuBtn.focus();
      fireEvent.click(menuBtn);

      const dialog = screen.getByRole('dialog', { name: /main navigation menu/i });
      expect(dialog).toBeInTheDocument();

      const focusables = dialog.querySelectorAll('a[href], button:not([disabled])');
      expect(focusables.length).toBeGreaterThan(2);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      // Initial focus moves inside dialog
      expect(document.activeElement).toBe(first);

      // Shift+Tab on first wraps to last
      fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(last);

      // Tab on last wraps to first
      fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
      expect(document.activeElement).toBe(first);

      // Escape closes dialog and restores focus to trigger
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog', { name: /main navigation menu/i })).not.toBeInTheDocument();
      await Promise.resolve();
      expect(document.activeElement).toBe(menuBtn);
    });

    it('traps Tab/Shift+Tab inside Search dialog, renders real <button> results, and restores focus on close', async () => {
      render(<Navbar />);
      const searchBtn = screen.getByRole('button', { name: /open search dialog/i });
      searchBtn.focus();
      fireEvent.click(searchBtn);

      const dialog = screen.getByRole('dialog', { name: /search catalog/i });
      const searchInput = screen.getByRole('textbox', { name: /search defender catalog/i });
      expect(document.activeElement).toBe(searchInput);

      // Search input must not have inline outline: none
      expect(searchInput.style.outline).not.toBe('none');

      // Typing renders real <button> elements for search results
      fireEvent.change(searchInput, { target: { value: 'OCTA' } });
      const resultBtn = screen.getByRole('button', { name: /DEFENDER OCTA/i });
      expect(resultBtn.tagName).toBe('BUTTON');

      // Tab on last focusable wraps to first inside Search dialog
      const focusables = dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])');
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      last.focus();
      fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
      expect(document.activeElement).toBe(first);

      // Shift+Tab on first wraps to last
      fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(last);

      // Close via Escape restores focus to search trigger
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog', { name: /search catalog/i })).not.toBeInTheDocument();
      await Promise.resolve();
      expect(document.activeElement).toBe(searchBtn);
    });

    it('closes Menu dialog when Search is opened so two aria-modal dialogs never overlap, and traps focus with 0 search results', async () => {
      render(<Navbar />);
      const menuBtn = screen.getByRole('button', { name: /toggle navigation menu/i });
      const searchBtn = screen.getByRole('button', { name: /open search dialog/i });

      fireEvent.click(menuBtn);
      expect(screen.getByRole('dialog', { name: /main navigation menu/i })).toBeInTheDocument();

      // Opening Search while Menu is open must close Menu
      fireEvent.click(searchBtn);
      expect(screen.queryByRole('dialog', { name: /main navigation menu/i })).not.toBeInTheDocument();
      const searchDialog = screen.getByRole('dialog', { name: /search catalog/i });
      expect(searchDialog).toBeInTheDocument();

      // 0-result search still traps Tab/Shift+Tab cleanly between close button and input
      const searchInput = screen.getByRole('textbox', { name: /search defender catalog/i });
      const closeBtn = screen.getByRole('button', { name: /close search/i });
      fireEvent.change(searchInput, { target: { value: 'ZZZZZ_NO_MATCH' } });
      expect(screen.getByText(/NO MATCHING SPECIFICATIONS OR MODELS FOUND/i)).toBeInTheDocument();

      searchInput.focus();
      fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
      expect(document.activeElement).toBe(closeBtn);
      fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(searchInput);

      // Escape closes Search and restores focus to Search trigger with no modal left behind
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await Promise.resolve();
      expect(document.activeElement).toBe(searchBtn);
    });

    it('moves programmatic focus to #models instead of dropping to document.body when activating a search result', async () => {
      render(<App />);
      const searchBtn = screen.getByRole('button', { name: /open search dialog/i });
      fireEvent.click(searchBtn);

      const searchInput = screen.getByRole('textbox', { name: /search defender catalog/i });
      fireEvent.change(searchInput, { target: { value: 'OCTA' } });

      const searchDialog = screen.getByRole('dialog', { name: /search catalog/i });
      const resultBtn = searchDialog.querySelector('button[type="button"]:not([aria-label="Close search"])');
      expect(resultBtn).toBeTruthy();

      fireEvent.click(resultBtn);
      expect(screen.queryByRole('dialog', { name: /search catalog/i })).not.toBeInTheDocument();
      await Promise.resolve();

      const modelsSection = document.getElementById('models');
      expect(modelsSection).toHaveAttribute('tabindex', '-1');
      expect(document.activeElement).toBe(modelsSection);
    });

    it('marks inactive perspective layers inert in ShowroomSpotlightStage', () => {
      const { container } = render(<ShowroomSpotlightStage />);
      const canvas = container.querySelector('.shared-staging-canvas');
      const layers = Array.from(canvas.children).slice(0, 3);
      const [aeroLayer, cockpitLayer, studioLayer] = layers;

      // Default is AERO active
      expect(aeroLayer.hasAttribute('inert')).toBe(false);
      expect(cockpitLayer.hasAttribute('inert')).toBe(true);
      expect(studioLayer.hasAttribute('inert')).toBe(true);

      // Switch to COCKPIT
      fireEvent.click(screen.getByRole('button', { name: /^COCKPIT$/i }));
      expect(aeroLayer.hasAttribute('inert')).toBe(true);
      expect(cockpitLayer.hasAttribute('inert')).toBe(false);
      expect(studioLayer.hasAttribute('inert')).toBe(true);

      // Switch to STUDIO
      fireEvent.click(screen.getByRole('button', { name: /^STUDIO$/i }));
      expect(aeroLayer.hasAttribute('inert')).toBe(true);
      expect(cockpitLayer.hasAttribute('inert')).toBe(true);
      expect(studioLayer.hasAttribute('inert')).toBe(false);
    });
  });

  describe('Task D: Landmarks & skip-to-content link', () => {
    it('renders skip-to-content link as first focusable element and primary <nav> landmark', () => {
      const { container } = render(<App />);
      const skipLink = screen.getByRole('link', { name: /skip to main content/i });
      expect(skipLink).toHaveAttribute('href', '#main-content');

      const firstFocusable = container.querySelector('a[href], button, input');
      expect(firstFocusable).toBe(skipLink);

      const nav = screen.getByRole('navigation', { name: /primary navigation/i });
      expect(nav).toBeInTheDocument();

      const main = screen.getByRole('main');
      expect(main).toHaveAttribute('id', 'main-content');
    });
  });
});
