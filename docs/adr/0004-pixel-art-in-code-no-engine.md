# 0004. Draw pixel art in code with canvas, no game engine

- Status: Accepted
- Date: 2026-12-02

## Context

The feed card must load fast, the judges penalise AI-looking art, and we have no artist hours to draw a new creature per day.

## Decision

Nooklings, lures and scenes are pixel grids built in TypeScript (`pixels.ts`, `scene.ts`) and drawn to small canvases scaled by whole numbers. Creatures are assembled from parts (body, crown, pattern, eyes, palette) with one outline pass. No Phaser, no image files.

## Consequences

About 30 KB of JavaScript, thousands of distinct creatures, a consistent hand-made look. Art changes are code changes. Hand-drawn parts from Hazel can be added later as grids of the same size.
