---
bump: none
title: The step-up test runs with a desktop mouse
---
Focus starts only where the pointer can hover. Dev CI's headless Linux Chrome reports no pointing device, so the new `habit-tasks-test` click never started Focus and failed v3.35.1 there. The suite now launches with the same desktop input settings as `accessibility-test`. Components.md records that the step-up line is desktop-only. No app change.
