# Aether Website — Visual Direction

## Creative direction: “A technical instrument, not a gaming ad”

Aether is a developer tool. The visual language should feel like a carefully engineered 3D workstation: precise, calm, confident, and tactile. Avoid the neon esports aesthetic and generic AI SaaS visual tropes.

## Suggested visual system

Treat these as starting tokens, then validate contrast and refine in the actual browser:

- Background: deep graphite / ink, e.g. `#0B0E12`.
- Main surface: `#11161C`.
- Raised surface: `#171E26`.
- Primary text: cool off-white, e.g. `#E9EEF2`.
- Secondary text: muted steel, e.g. `#9AA8B5`.
- Hairline borders: low-contrast slate, e.g. `#26313C`.
- Accent: restrained ion-cyan / glacier blue, e.g. `#79D9E8`.
- Optional secondary accent: desaturated warm amber used sparingly for warnings or data emphasis.

Use CSS custom properties. Do not apply every accent to every component. The dark mode should feel intentional, not just black backgrounds with white cards. A light theme is optional; if implemented, it must be fully designed rather than mechanically inverted.

## Typography

- Use one high-quality sans family for interface and editorial headings. Consider Geist, Inter, or another contemporary grotesk after checking licensing and performance.
- Use a restrained mono face for code, technical labels, versions and metadata.
- Establish a deliberate type scale with large display type, readable body widths, strong heading contrast and compact metadata.
- Avoid all-caps paragraphs, oversized italic words, and random font mixing.

## Layout and composition

- Use a 12-column desktop grid, generous gutters, a consistent max-width and deliberate vertical rhythm.
- Vary section composition: some asymmetric feature layouts, a wide editor image, technical diagrams, code/terminal panels and concise spec tables.
- Use borders, alignment, negative space and typography to establish hierarchy. Do not place every section in a rounded rectangle.
- Use modest radii and consistent border widths. Reserve large rounded corners for a few meaningful surfaces.
- Keep body line length comfortable and ensure headings wrap elegantly on mobile.

## Imagery and diagrams

Preferred order:
1. Authentic screenshots/video/viewport captures from the actual Aether project.
2. Actual sample scenes, project assets or generated captures that can be verified against the real editor/runtime.
3. Bespoke technical diagrams: ECS command flow, renderer tiers, asset/export pipeline, MCP flow, VM test workflow.
4. A labelled illustrative editor schematic only when authentic product imagery is unavailable.

Never use random stock 3D renders, random game art, fake user testimonials, generic robot illustrations or generated dashboard screenshots. Do not present an independent WebGL/Three.js demo as a capture of Aether's renderer.

## Motion

- Use motion to clarify state and spatial relationships: nav, tabs, expand/collapse, diagram sequencing, subtle hero depth.
- Prefer short, calm easing. No bounce by default.
- Avoid looping particle backgrounds, large parallax, cursor-following blobs, scroll-jacking and animation that blocks content.
- Respect `prefers-reduced-motion` and avoid layout shifts.

## Interaction styling

Define coherent hover, focus-visible, active, disabled, loading, success and error states. Use a clear keyboard focus ring. Buttons should have distinct primary, secondary, quiet and text-link treatments. Do not turn every link into a pill button.

## What to avoid

- Default AI-generated landing page structure: centered heading, gradient blob, three equal feature cards, logo strip, generic testimonial cards, repeated rounded panels.
- Glassmorphism as the main design language.
- Random gradients and glow outlines on every panel.
- Emoji icons as substitutes for a real icon system.
- Fake live metrics, fake benchmark charts, fake social proof, fake release counters.
- Decorative buttons, unusable tabs, hover-only navigation, and excessive micro-animations.
