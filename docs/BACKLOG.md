# Proposed work

1. Validate the approved baseline on a physical Android device and capture reference screens for each theme. Verify touch drag, Android Back, photo handling and both backup paths.
2. Review reduced motion on every interaction and verify any observed defects before approval. Prefer existing CSS and Web Animations for small fixes.
3. Evaluate SortableJS only if touch reordering needs a substantive fix. Its framework-independent touch support could reduce custom gesture code. Keep keyboard alternatives and test persisted order.
4. Consider individual Lucide SVGs for missing icons. Inline only approved assets to avoid runtime JavaScript and preserve bespoke artwork.
5. Consider AutoAnimate for a specific list transition, or Motion for more complex orchestration. They overlap for basic transitions. Keep the existing system unless measurements and design review justify a change.
6. Consider Canvas Confetti only for an approved celebration. Enable reduced-motion handling and measure mobile rendering cost.

These ideas are awaiting approval. No runtime libraries were added for migration.

| Candidate | Expected benefit and integration cost |
| --- | --- |
| [SortableJS](https://github.com/SortableJS/Sortable), MIT | Could replace custom touch gesture handling. Requires Android, keyboard and order-persistence testing. Select the smallest build with the needed capabilities. |
| [Lucide](https://github.com/lucide-icons/lucide/blob/main/LICENSE), ISC with MIT notices for inherited icons | Individual SVGs bring consistent artwork for new controls without a runtime library. Review icon accessibility and retain required notices. |
| [AutoAnimate](https://github.com/formkit/auto-animate), MIT | Could simplify list insertion and movement. Check reduced-motion behavior and overlap with the app's existing transitions. |
| [Motion](https://motion.dev/docs/upgrade-guide), MIT | Mini animate is documented at about 2.5 kB. Consider it only for an approved transition where the existing Web Animations code becomes difficult to maintain. |
| [Canvas Confetti](https://github.com/catdad/canvas-confetti), ISC | Provides a ready-made isolated celebration with a reduced-motion option. Check the selected build size and rendering on Android. |

Before adopting a package, check the chosen version's release history and advisories, measure its compressed contribution to the standalone export, and run the offline and Android checks with the local bundle.
