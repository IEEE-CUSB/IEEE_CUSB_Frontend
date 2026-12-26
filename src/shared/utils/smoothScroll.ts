import Lenis from 'lenis';
import { MutableRefObject } from 'react';

const SCROLLABLE_OVERFLOW = new Set(['auto', 'scroll', 'overlay']);

const isRootScrollNode = (node: HTMLElement): boolean =>
  node === document.body || node === document.documentElement;

const isBackgroundScrollLocked = (): boolean => {
  const bodyOverflow =
    document.body.style.overflow || getComputedStyle(document.body).overflowY;
  const htmlOverflow =
    document.documentElement.style.overflow ||
    getComputedStyle(document.documentElement).overflowY;

  return (
    bodyOverflow === 'hidden' ||
    bodyOverflow === 'clip' ||
    htmlOverflow === 'hidden' ||
    htmlOverflow === 'clip'
  );
};

const isFullScreenOverlay = (
  node: HTMLElement,
  style: CSSStyleDeclaration
): boolean => {
  if (style.position !== 'fixed') return false;
  const rect = node.getBoundingClientRect();
  return (
    rect.height >= window.innerHeight * 0.75 &&
    rect.width >= window.innerWidth * 0.5
  );
};

const isScrollableContainer = (
  node: HTMLElement,
  style: CSSStyleDeclaration
): boolean => {
  if (
    SCROLLABLE_OVERFLOW.has(style.overflowY) &&
    node.scrollHeight > node.clientHeight + 1
  ) {
    return true;
  }
  if (
    SCROLLABLE_OVERFLOW.has(style.overflowX) &&
    node.scrollWidth > node.clientWidth + 1
  ) {
    return true;
  }
  return false;
};

/**
 * Prevents Lenis from hijacking wheel/touch scroll events inside modals,
 * full-screen overlays, form controls, or any inner scrollable container
 * (e.g. "My Applications", dropdowns, modal bodies, textareas).
 */
const shouldPreventLenis = (node: HTMLElement): boolean => {
  if (isRootScrollNode(node)) return false;

  if (isBackgroundScrollLocked()) return true;

  if (
    node.hasAttribute('data-lenis-prevent') ||
    node.matches(
      'dialog, [role="dialog"], [aria-modal="true"], textarea, select, .ql-editor'
    )
  ) {
    return true;
  }

  const style = window.getComputedStyle(node);
  if (isFullScreenOverlay(node, style)) return true;

  return isScrollableContainer(node, style);
};

/**
 * Initialize Lenis smooth scroll.
 * Pass an optional ref and the Lenis instance will be stored in it so the
 * caller can pause/resume scrolling (e.g. when a modal is open).
 */
export const initSmoothScroll = (
    lenisRef?: MutableRefObject<Lenis | null>
): (() => void) => {
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        prevent: shouldPreventLenis,
    });

    if (lenisRef) {
        lenisRef.current = lenis;
    }

    let rafId: number;
    function raf(time: number) {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    // Cleanup function
    return () => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
        if (lenisRef) {
            lenisRef.current = null;
        }
    };
};
