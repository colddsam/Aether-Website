# Always-on quality and product-accuracy rules

- Product truth comes from the current `reference/Aether/` repository. Re-check it before adding or revising feature copy.
- No fabricated capabilities, performance metrics, download links, platform availability, customer quotes, logos, badges, or usage numbers.
- Separate editor packages from game export targets. A target may be exportable without there being a downloadable editor binary for that platform.
- Release downloads must be built from actual GitHub Release assets. Match a release asset by platform and architecture; display its real filename, size and URL. Missing asset means no download action.
- State the known limitations from the latest release notes in a clear and findable location.
- Do not represent a conceptual mockup or an independently rendered Three.js scene as a screenshot of the Aether editor.
- Every button, tab, filter, search field, dropdown, modal, and link must work. Remove controls that cannot be made functional.
- Avoid template-like visual patterns. Prefer custom layout, exact typography, careful spacing and a small number of strong interaction patterns.
- Avoid animation that competes with reading or harms performance. Support `prefers-reduced-motion`.
- Use accessible semantic HTML, keyboard support, useful alt text, focus-visible styles, and responsive layouts.
- Do not alter the engine source tree in `reference/Aether/`.
