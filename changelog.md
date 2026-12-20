# Changelog

All notable changes to this project will be documented in this file.

## [0.4.13]

### Changed

- Accepts `@sito/ui` 0.17 (peer `>=0.3.2 <0.18.0`, was `<0.15.0`). The bundled `@sito/ui` styles (`dist/sitoUi.css`) now come from 0.17.0, so `--sito-ui-button-font-weight` and the other 0.15-0.17 tokens work for dashboard buttons. No dashboard code changes were needed (e30a347).

## [0.4.12]

### Fixed

- `AutocompleteInput` shows a non-interactive "no options" item (`_accessibility:components.autocomplete.empty`) instead of an empty bar when there are no suggestions and no create option. Consumers should define that translation key (badea00). Without a `TranslationProvider` the input keeps working and the message falls back to "No options available" (1c7c179).

## [0.4.11]

### Changed

- Accepts `@sito/ui` 0.14 (peer `>=0.3.2 <0.15.0`, was `<0.14.0`). The bundled `@sito/ui` styles (`dist/sitoUi.css`) now come from 0.14.0: stacked dialogs, and `Tooltip` opens on focus only after keyboard navigation (its open state is the `data-keyboard-focus` attribute instead of `:has(:focus-visible)`). No dashboard code changes were needed (80f3625).

### Fixed

- Dev dependencies: `glob` and `minimatch` overridden to patched versions (f17cb82, 9b3e172).

## [0.4.10]

### Changed

- Accepts `@sito/ui` 0.12 and 0.13 (peer `>=0.3.2 <0.14.0`, was `<0.12.0`). The bundled `@sito/ui` styles (`dist/sitoUi.css`) now come from 0.13.0: `--sito-ui-radius-pill` defaults to 0.5rem, and `ContextMenuItem` `color` only accepts `"default" | "error"`. No dashboard code changes were needed (9d4dd0c).

## [0.4.9]

### Changed

- Softer corners, no more pill shapes. `Chip` (`.chip-main`) goes from `rounded-3xl` to `rounded-lg` (cc6069d), text actions (`.text-action`) from `rounded-4xl` to `rounded-lg` (3d2ff8b), and `Badge` from `rounded-full` to `rounded-md` because it grows wider than tall with several digits (55024c6). Circular icon actions (`.icon-action`, 32x32) stay `rounded-full`.

## [0.4.8]

### Fixed

- `AutocompleteInput` with `multiple` and `helperText`: the selected-value chips sat below the input, over the helper text (66099d9). They were centered on the container that also holds the helper text; they now render inside the text input field, like the clear button.

## [0.4.7]

### Changed

- Accepts `@sito/ui` 0.11 (peer `>=0.3.2 <0.12.0`, was `<0.11.0`). The bundled `@sito/ui` styles (`dist/sitoUi.css`) now come from 0.11.0: toasts have an `info` color, are filled by default (no accent stripe), fade to a new color when updated in place, and a removed icon such as a spinner shrinks out while the message slides in.

## [0.4.6]

### Fixed

- Tapping an input's label now focuses the field (mobile). `TextInput` and `SelectInput` only linked the label with `htmlFor` when the consumer passed an `id`; without one (the default in `AutocompleteInput`, many forms) the floating label, which sits over the field, swallowed the tap. Both now fall back to a `useId()` id.
- Non-native `SelectInput`: the label points to the visible field. The hidden `<select>` no longer repeats the `id`, which was duplicated in the DOM and made the label target the hidden, non-focusable element.

## [0.4.5]

### Fixed

- Pressed buttons keep their own `transform`. The bundled `@sito/ui` styles (`dist/sitoUi.css`) now come from `@sito/ui` 0.10.2, whose `Button` press feedback uses the standalone `scale` property instead of `transform`. With 0.10.1, an icon button centred with `translateY(-50%)` (e.g. a password toggle) dropped half its height while pressed, also with reduced motion.

## [0.4.4]

### Fixed

- `AutocompleteInput`: typed text is no longer wiped when the parent re-renders. The input text synced from `value` whenever its object identity changed, so a consumer passing an equal but rebuilt value (e.g. `value={{ ...value, name: label }}`) lost what the user was typing on every render and saw the selected option's label come back. The text now resyncs only when the selected option's `id` or label changes.

## [0.4.3]

### Fixed

- Dropdown lists no longer get cut off by scrolling containers such as dialogs. A new internal `useDropdownPlacement` hook measures the space left inside the nearest clipping ancestor: when the list does not fit below the input it opens on the side with more room, and when it fits nowhere its height is capped so it scrolls. Applies to `AutocompleteInput` suggestions and the custom (non-native) `SelectInput` options. Opened-up lists get the `dropdown-opens-up` class.
- `AutocompleteInput`: typed text no longer runs under the clear (X) button. The input gets `autocomplete-input-clearable` (right padding) while the button shows.

### Changed

- `.autocomplete-input-container` is now `position: relative`, so upward suggestion lists anchor to the input.

## [0.4.2]

### Fixed

- CommonJS build: `.cjs` chunks no longer start with an ESM `import "./X.css"` (injected by `vite-plugin-lib-inject-css`), which made `require("@sito/dashboard")` and 10 of the subpath `.cjs` files throw `SyntaxError: Cannot use import statement outside a module`. They now use `require("./X.css")`; consumers loading them outside a bundler must handle `.css` the usual way (e.g. Jest `moduleNameMapper`). Closes #82.
- Type declarations: relative specifiers in the emitted `.d.ts` files now carry explicit `.js` extensions (`export * from './components/index.js'`), so consumers with `moduleResolution: "node16"` / `"nodenext"` see the exports instead of `TS2305: Module '"@sito/dashboard"' has no exported member ...`. `"bundler"` resolution is unaffected. Closes #83.

### Added

- `dist:check` script (part of `full`): verifies every path in `package.json` entry fields exists and every `dist/*.cjs` file parses as CommonJS.

### Changed

- Developed and tested against `@sito/ui@0.10.1` (devDependency), whose `.d.ts` files also carry explicit extensions, so a `node16`/`nodenext` consumer type-checks `@sito/dashboard` and `@sito/ui` imports cleanly. Peer range unchanged (`>=0.3.2 <0.11.0`).

## [0.4.1]

### Changed

- Widened the `@sito/ui` peer dependency range from `>=0.3.2 <0.10.0` to `>=0.3.2 <0.11.0`, so apps can use `@sito/ui@0.10.x` (`Icon` atom with blur swap used by `IconButton`, `sito-ui-pressable`) together with `@sito/dashboard`. The library is now developed and tested against `@sito/ui@0.10.0` (devDependency); 0.10.0 keeps the public exports, class names and built `styles.css` rules it uses (`Button`, `IconButton`, `IconButtonSize`, `@sito/ui/styles.css`).

## [0.4.0]

### Added

- `AutocompleteInput`'s `createOption` accepts an optional `isExisting(inputValue)` callback. When it returns `true` the creation row is hidden, in addition to the built-in exact label match. Lets consumers with composite labels (for example `alias (name)`) hide "Create" when the typed value matches part of an existing option.

### Changed

- Reorganized the source tree: components are grouped into `src/components/atoms`, `molecules` and `organisms`; the former `components/Form` group is gone (its shared types and state helpers live in `src/lib/form`, and the `./Form` subpath is built from `src/entries/Form.ts`); tests moved to `tests/` and stories to `stories/`, both mirroring the levels; the bare `components` / `lib` / `providers` / `hooks` import aliases were replaced by a single `@/` alias for `src/`. No change to the public API: export names, props and package subpath exports (`.`, `./Form`, `./Table`, ...) are the same, with the same emitted JS filenames. Only the internal `.d.ts` locations behind the `types` conditions moved (e.g. `dist/components/atoms/Badge/index.d.ts`, `dist/entries/Form.d.ts`).

### Fixed

- `AutocompleteInput` search is now accent-insensitive: suggestions, the exact-match check that hides the creation row, and `autoSelectOnBlur` ignore diacritics as well as case, so typing `arros` finds `ARRÒS AMB VERDURES` and `cafe` no longer offers to create an existing `Café`. Closes #78.

### Security

- Raised `undici` (via `jsdom`/`vitest`) from 7.29.1 to 7.30.1 (GHSA-xjj6-f33q-929c, high) and `vitest` from 4.1.11 to 4.1.12, which brings `@vitest/mocker` 4.1.12 (GHSA-qxg6-89mg-rqv8, GHSA-xp26-3454-mjgp). All are **development** dependencies and do not ship in the published package. The `undici` override is kept identical in `package.json` (`overrides` and `pnpm.overrides`) and `pnpm-workspace.yaml`.

## [0.3.7]

### Fixed

- `@sito/ui`'s stylesheet (~28 KB) was inlined twice: once in `Button.css` and once in `IconButton.css`, so apps using both components shipped it twice. `Button` and `IconButton` now reach `@sito/ui` through one shared module (`src/styles/sitoUi.ts`) whose stylesheet (`sitoUi.css`: `@sito/ui` styles, the `--sito-ui-*` token mapping and both components' overrides, in that order) is emitted once. The CSS content and cascade order are unchanged; total CSS in `dist` drops from ~107 KB to ~78 KB.
- `@sito/ui` and `react`/`react-dom` subpath imports (e.g. `react/jsx-runtime`, `@sito/ui/styles.css`) are now always external in the build, so peers are never inlined.

## [0.3.6]

### Changed

- Widened the `@sito/ui` peer dependency range from `>=0.3.2 <0.5.0` to `>=0.3.2 <0.10.0`, so apps can use `@sito/ui@0.9.x` (sticky dialog header/actions and `dvh` sizing, sito8943/ui#61) together with `@sito/dashboard`. The library is now developed and tested against `@sito/ui@0.9.1` (devDependency); it only uses `Button`, `IconButton`, the `IconButtonSize` type and `@sito/ui/styles.css`, which have no breaking changes for it across 0.4 → 0.9.

## [0.3.5]

### Fixed

- `Tooltip` and `AutocompleteInput` no longer swallow the Escape key when they have nothing open. Since 0.3.3 the tooltip trigger stopped Escape even while the tooltip was hidden, and `AutocompleteInput` did the same when it had no suggestions, so a dialog opened from a button with a tooltip (such as the add button in `@sito/dashboard-app`'s `Page` header, which keeps focus after the click) could not be closed with Escape. Escape is now only consumed while the tooltip is visible or the suggestions list is open. Closes #74.

## [0.3.4]

### Added

- Added `useOptionalTableOptions()`: same value as `useTableOptions()`, but returns `undefined` instead of throwing when there is no `TableOptionsProvider`. Lets components that can render with or without a table (such as `@sito/dashboard-app`'s `Page`) read the filter count without forcing apps to mount the provider (sito8943/-sito-dashboard-app#86).

### Fixed

- `Chip` variants had no colors anywhere: the variant was only added as a bare class (`success`, `info`, …) that nothing styled, so every chip looked the same unless the app defined global classes with those names. The package stays headless; `Chip` now also adds a namespaced `chip-<variant>` class for theme layers to target without clashing with global classes (the bare class is kept for compatibility). `.storybook/theme.css` styles every variant from the theme tokens, and `@sito/dashboard-app/theme.css` does the same for apps. Added `"default"` (the actual default value) to the `variant` type, exported the list as `CHIP_VARIANTS`, a Storybook `Variants` story, and tests for the classes and for theme coverage of every variant. Closes #68.
- Widened the `@sito/ui` peer dependency range from `>=0.3.2 <0.4.1` to `>=0.3.2 <0.5.0`. `@sito/dashboard-app@0.2.4` depends on `@sito/ui@0.4.1`, which fell outside the old range, so consumers had to pin `@sito/dashboard` to `0.3.1` with a package-manager override. The library is already developed and tested against `@sito/ui@0.4.1` (devDependency). Closes #67.

### Security

- Raised pnpm/npm overrides for vulnerable transitive **development** dependencies flagged by Dependabot (none of them ship in the published package): `undici` 7.29.0 → 7.29.1 (via `jsdom`/`vitest`), `smol-toml` 1.7.0 → 1.9.0 (via `knip`), `source-map-js` 1.2.1 → 1.2.2 (via Tailwind/PostCSS/`jsdom`), `browserslist` 4.28.5 → 4.28.7 (via Babel/Storybook docgen) and `brace-expansion@5` → 5.0.12 (via `minimatch`). Overrides are kept identical in `package.json` (`overrides` and `pnpm.overrides`) and `pnpm-workspace.yaml`.
- `sprintf-js` 1.0.3 (via `argparse` ← `@microsoft/api-extractor`, build-time only) has no patched release yet and is not overridden.

## [0.3.3]

### Fixed

- Stopped the Escape key from propagating past `AutocompleteInput`, `SelectInput`, `Dropdown`, `Tooltip`, and `FilterDropdown` once it closes their own popup/suggestions/options list, so pressing Escape inside one of these components nested in another closeable container (e.g. a filter dropdown, or a future dialog) no longer also closes the parent.

## [0.3.1]

### Fixed

- Fixed the `AutocompleteInput` first selected chip collapsing to an empty pill in multiple mode by giving the chip and its text a minimum width and widening the selected-value container, so long labels truncate with an ellipsis instead of shrinking to zero.

## [0.3.0]

### Added

- Added the optional `Table.showSortPreviewOnHover` prop, disabled by default, so inactive sortable headers can preview the order that the next click will apply.
- Added a reserved sort-indicator state to prevent header content from shifting when the current or preview chevron becomes visible.
- Added regression coverage, a Storybook scenario, and consumer documentation for sortable-header hover previews.

### Changed

- Reused a shared next-sort-order helper for both hover previews and sort interactions, keeping the displayed preview aligned with the order applied on click.

### Fixed

- Limited sortable-header hover background styles to inactive headers with previews enabled, preventing normal and active header hover styles from being overridden.

## [0.2.0]

### Added

- Added optional `AutocompleteInput.createOption` support so consumers can render and select a localized creation row when the typed value has no exact option match.
- Added mouse and keyboard regression coverage plus a `Creatable` Storybook scenario for the new autocomplete flow.

## [0.1.3] - 2026-07-16

### Changed

- Moved `@sito/ui` to peer dependencies with the compatible range `>=0.3.2 <0.4.0`, while keeping `0.3.3` as the development version, so consumers provide one shared primitive instance without requiring a Dashboard release for every compatible UI patch.

## [0.1.2] - 2026-07-16

### Fixed

- Fixed `AutocompleteInput` in multiple mode so selecting an option with the mouse or keyboard keeps the suggestions open, allowing consecutive selections without refocusing the input.
- Fixed long selected values overlapping the input label or wrapping onto multiple lines by constraining the chip container, truncating oversized labels, and keeping additional chips on a single line.
- Fixed the selected-value overflow measurement so the compact first-chip plus `+N` summary is recalculated from the complete selection whenever the value changes.
- Added regression coverage for selecting multiple suggestions consecutively.

## [0.1.1] - 2026-07-15

## [0.1.0] - 2026-07-15

### Added

- Added `@sito/ui@0.3.0` as the shared primitive dependency for dashboard controls.
- Added `src/styles/ui.css` as a compatibility bridge that imports the shared UI styles and maps the existing dashboard semantic color variables to the `--sito-ui-*` token contract.
- Added a staged React 19 and toolchain migration plan documenting the upgrade decisions, checkpoints, and developer verification commands.
- Added type-aware Oxlint configuration and dedicated `lint`, `lint:fix`, `format`, and `format:check` commands.
- Added Knip dependency analysis through `deps:check`, including documented exceptions for the TypeScript compiler fallback and Browserslist data package.
- Added `@typescript/typescript6` as the JavaScript Compiler API fallback required by `vite-plugin-dts`/`unplugin-dts` when the primary compiler is TypeScript 7.

### Changed

- Updated `Button` and `IconButton` to delegate their base behavior to the `@sito/ui` primitives while preserving the existing `@sito/dashboard` props, class hooks, variants, colors, and dashboard-specific submit styles. Buttons now also inherit the shared pressed-state interaction, including the subtle active scale effect.
- Updated the runtime baseline to React and React DOM `19.2.7`, with React peer dependencies now requiring `^19.0.0`, and aligned the React type packages with React 19.
- Updated the development runtime to Node `22.18.0` and pnpm `10.34.4`, replaced the npm lockfile with `pnpm-lock.yaml`, and documented pnpm-based development commands.
- Updated the compiler and build stack to TypeScript `7.0.2`, Vite `8.1.4`, `@vitejs/plugin-react` `6.0.3`, and `vite-plugin-dts` `5.0.3`.
- Updated Storybook to `10.4.6`, Vitest to `4.1.10`, jsdom to `29.1.1`, Testing Library packages to their React 19-compatible releases, and Prettier to `3.9.5`.
- Updated the TypeScript output target from ES5 to ES2020, made the internal `components`, `lib`, and `providers` aliases explicit, and aligned the Node configuration with `NodeNext` module resolution.
- Externalized `@sito/ui` and both React JSX runtimes from the Vite library bundle so consumers share a single runtime and primitive implementation.
- Replaced the previous ESLint/Prettier/Depcheck lint chain with separate Oxlint, Prettier, Knip, TypeScript/Vite build, and Vitest validation stages in `pnpm run full`.
- Updated CI to Node 22 and pnpm with frozen-lockfile installs, current checkout/setup actions, pnpm caching, and a pnpm-based consumer type smoke test.
- Updated the dependency overrides to `lodash@4.18.1` and `esbuild@0.28.1` for both package-manager-compatible override formats.

### Fixed

- Fixed Storybook's Vite alias composition by using `mergeAlias`, preserving aliases supplied as either arrays or objects while continuing to remove library-only plugins from the Storybook build.
- Fixed React 19 compatibility in `Tooltip` by tightening the cloned child element type used to inject `aria-describedby`.
- Fixed TypeScript 7 compatibility in table stories by using `undefined` for optional expansion callbacks instead of `null`.
- Fixed table pagination select handlers to read from the correctly typed `HTMLSelectElement.currentTarget` without unsafe input-element casts.
- Fixed the `BarsStaggered` icon type import so it resolves from the local icon types module instead of the invalid `main` package alias.
- Fixed type-aware lint findings across table filters, expanded-row handling, providers, stories, form controls, and utility helpers without changing their public APIs.
- Fixed Knip false positives caused by stale ESLint configuration, TypeScript path aliases, and a package-like reference inside Storybook's local theme comments.

### Removed

- Removed ESLint, its legacy configuration files, and the obsolete ESLint/Prettier/JSDoc/import-sort plugin dependencies after migrating to Oxlint.
- Removed Depcheck and its ignore configuration after migrating dependency validation to Knip.
- Removed `package-lock.json` after standardizing local development and CI on pnpm.

## [0.0.87] - 2026-06-16

### Changed

- Converted the library theme layer to a headless model by removing the bundled `src/styles/base-colors.css` import from the public entrypoint. Components now ship structure and behavior styles only, while consumer apps are responsible for providing their own color/theme CSS for semantic classes such as table, input, badge, and filter surfaces.
- Added Storybook-local `theme.css` so the component docs/demo keep rendering with a consumer-style color layer after the headless theme change.

### Fixed

- Extended `ButtonBaseProps` to accept arbitrary `data-*` attributes, avoiding TypeScript errors in consumer apps that attach tooltip, analytics, or testing attributes to `Button` and `IconButton`, especially in linked installs where React type augmentations may not be shared.

## [0.0.86] - 2026-06-15

### Changed

- Added package manager overrides for `lodash` and `esbuild`, pinning them to `4.18.0` and `0.28.1` respectively, and refreshed the lockfile to match.

### Fixed

- Wrapped the component-level rules in `src/styles/base-colors.css` inside `@layer components` so consumer builds using Tailwind v4 keep the library styles instead of dropping selectors that overlap with utility-layer output.

## [0.0.85] - 2026-06-14

### Added

- Added `className`, `iconClassName`, and `labelClassName` to `ActionType` so consumers can style action buttons, icon wrappers, and visible labels more precisely.
- Added support for passing action-level button/icon classes through table row sticky actions and selection-bar multi actions.
- Added Storybook and test coverage for `Actions.showTooltips={false}` and for the new action-part class hooks.

### Changed

- Updated `Actions` so icon-only actions use the library `Tooltip` component by default instead of relying on tooltip-specific data attributes on `Action`.
- Updated consumer docs (`docs/usage-guide.md`, `docs/style-customization.md`, and `docs/translations-reference.md`) to document tooltip behavior and the new action styling hooks.

### Fixed

- Fixed tooltip rendering and positioning by moving `Tooltip` to a portal-based implementation that supports hover and focus triggers, closes on `Escape`, clamps horizontally to the viewport, and flips below the trigger when there is no room above.
- Fixed standalone and grouped action tooltip support so `Actions` shows accessible tooltips for icon-only actions by default, while still allowing an opt-out via `showTooltips={false}`.

## [0.0.84] - 2026-06-05

### Changed

- Tightened the `Table` and filter TypeScript surface so filter keys and column keys can be constrained with generics instead of falling back to broad `string` keys.
- Updated `TableFilters`, `useTableOptions`, `TableOptionsProvider`, `ColumnType`, filter widgets, active filter chips, and related table helpers to preserve typed filter and column keys across sorting, hidden columns, and filter state.
- Enabled type-aware ESLint rules for the TypeScript codebase and aligned table/filter components with the stricter checks.
- Reorganized consumer docs by splitting the previous `docs/usage-guide.md` into focused guides: `docs/getting-started.md`, `docs/table-guide.md`, and `docs/table-state.md`, while keeping `docs/usage-guide.md` as the lightweight entry point.

### Fixed

- Fixed multiple table/filter typing mismatches surfaced by `tsc` after the generic key changes, including `ActiveFilters`, `Rows`, `TableHeader`, filter widgets, and `TableOptionsProvider`.
- Fixed unsafe filter value formatting in active filter chips to avoid stringifying arbitrary objects as `"[object Object]"`.
- Fixed Storybook and lint integration issues introduced by type-aware ESLint, including `.storybook` project-service parsing and non-awaited `viteFinal` configuration.

## [0.0.83] - 2026-06-05

### Added

- Added `autoSelectOnBlur?: boolean` prop to `AutocompleteInput` (defaults to `true`) so single-select inputs automatically select an option on blur when the typed text exactly matches an available option label.
- Added `AutocompleteInput` Storybook scenarios `AutoSelectOnBlur` and `AutoSelectOnBlurDisabled` to document the default blur auto-selection behavior and the opt-out via `autoSelectOnBlur={false}`.
- Added regression test coverage for `AutocompleteInput` blur auto-selection behavior with both the default enabled state and the explicit disabled state.

### Changed

- Updated consumer documentation (`README.md`, `docs/usage-guide.md`, and `AGENTS.md`) to document `AutocompleteInput.autoSelectOnBlur` and its default behavior.

## [0.0.82] - 2026-04-18

### Added

- Added `stopPropagation?: boolean` prop to `Action` (defaults to `false`) that calls `event.stopPropagation()` on click, preventing the click event from bubbling to parent handlers.
- Added `Action` Storybook file (`Action.stories.tsx`) with scenarios `Basic`, `WithText`, `Disabled`, `WithoutTooltip`, `StopPropagation`, and `WithoutStopPropagation` to document the new prop.

### Changed

- Updated `Action` JSDoc and consumer `usage-guide.md` to document the new `stopPropagation` prop.

## [0.0.81] - 2026-04-18

### Added

- Added `closeOnClick?: boolean` prop to `Dropdown` (defaults to `true`) that auto-closes the dropdown when clicking inside it.
- Added `Dropdown` Storybook scenarios `CloseOnClick` and `KeepOpenOnClick` to document the new auto-close behavior and the opt-out via `closeOnClick={false}`.
- Added `Dropdown` test coverage for default auto-close, explicit `closeOnClick={true}`, and persistent `closeOnClick={false}` behavior on both inner children and the menu container.

### Changed

- Updated `AGENTS.md` §9 Dropdown props table to document the new `closeOnClick` prop.

## [0.0.80] - 2026-04-13

### Added

- Added `unstyled?: boolean` and `hiddenContainer?: boolean` (alias) to `FileInput` so consumers can render only the native `<input type="file" />` without the default dropzone container, label, and preview UI.
- Added `FileInput` test coverage for `unstyled` and `hiddenContainer` modes to ensure input-only rendering works as expected.

### Changed

- Updated the `FileInput` Storybook `AsProfilePhoto` scenario to use `unstyled` mode for hidden-input profile photo flows.
- Updated documentation to include `FileInput` input-only usage and the `hiddenContainer` alias.

## [0.0.79] - 2026-04-13

### Fixed

- Fixed `TextInput` floating label overlap for native input types with browser-provided UI/text (`datetime-local`, `time`, `month`, `week`, `range`, `color`, and `file`) by keeping the label elevated by default, in addition to `date`.
- Added regression test coverage for `TextInput` floating-label behavior across all supported native overlap-prone input types.

## [0.0.78] - 2026-04-13

### Added

- Added `AutocompleteInput` Storybook scenario `MultipleWithControllerRequired` to document required validation with `react-hook-form` `Controller` in `multiple` mode.
- Added regression tests for `AutocompleteInput` required behavior in `multiple` mode and `TextInput` label required indicator rendering with `aria-required`.

### Changed

- Updated `AutocompleteInput` to resolve required state from both `required` and `aria-required` props and to expose the resulting `aria-required` value on the underlying input.
- Updated `AutocompleteInput` native `required` handling in `multiple` mode so the input is required only while no options are selected.
- Updated `AutocompleteInput` test assertion style to use `required` attribute checks compatible with current testing environment validation APIs.

### Fixed

- Fixed `TextInput` required asterisk rendering to also reflect `aria-required`, not only native `required`.
- Fixed `TextInput` floating label overlap for native input types with browser-provided UI/text (`datetime-local`, `time`, `month`, `week`, `range`, `color`, and `file`) by keeping the label elevated by default, in addition to `date`.
- Added regression test coverage for `TextInput` floating-label behavior across all supported native overlap-prone input types.

## [0.0.77] - 2026-04-13

### Added

- Added `ARCHITECTURE_RULES.md` with mandatory component/hook file-structure rules for agent-driven refactors.
- Added `Dropdown` support files `constants.ts` and `utils.ts` to centralize viewport margins/offsets and positioning helpers.

### Changed

- Refactored `Dropdown` to use extracted `computeDropdownPosition(...)` utility logic instead of keeping positioning calculations inline.
- Updated `DropdownPropsType` to extend `HTMLProps<HTMLDivElement>`, enabling passthrough container attributes (including `className` and other native `div` props).
- Aligned version references to `0.0.77` across package metadata and docs (`AGENTS.md`, `docs/README.md`, and this changelog).

## [0.0.76] - 2026-04-10

### Changed

- Aligned version references across package metadata and documentation to `0.0.76` (`AGENTS.md`, `docs/README.md`, and this changelog).
- Added explicit context typings for provider hooks and provider values so `useTranslation`, `useFilters`, and `useTableOptions` expose clearer return types and value properties in TypeScript IntelliSense.

## [0.0.75] - 2026-04-08

### Added

- Added `classNames(...classNamesList)` utility in `lib` to compose dynamic class names while trimming whitespace, ignoring falsy values, and supporting nested arrays.
- Added unit tests for `classNames` covering whitespace normalization, falsy filtering, nested arrays, and empty input behavior.

### Changed

- Exported `classNames` from `src/lib/index.ts` so it is available through the library `lib` entrypoint.
- Updated components with dynamic `className` composition to use `classNames` (Table, Actions, Badge, Button, Chip, Form inputs, IconButton, Loading, Tooltip) for consistent class output without extra spaces.

## [0.0.74] - 2026-03-27

### Fixed

- Fixed `TextInput` floating label behavior so `keep-label-up` is no longer forced after first focus/blur when there is no value and no placeholder.
- Fixed `TextInput` focus/blur handling to preserve direct `onFocus`/`onBlur` passthrough without internal focus-state side effects.

### Changed

- Updated `TextInput` test coverage to assert that empty inputs without placeholder do not keep the floating label up after focus/blur.

## [0.0.73] - 2026-03-25

### Added

- Added `TableOptionsProvider.initialState` to allow configuring initial `currentPage`, `pageSize`, `pageSizes`, `sortingBy`, `sortingOrder`, and `filters`.
- Added tests for `TableOptionsProvider` initial state overrides, value normalization, and reset behavior against configured defaults.

### Changed

- Updated consumer documentation with `TableOptionsProvider.initialState` usage and reset behavior tied to configured `initialState` defaults.

## [0.0.72] - 2026-03-25

### Fixed

- Fixed `TextInput` floating label behavior for `type="date"` to keep the label elevated and avoid overlap with the browser native date placeholder.
- Added regression test coverage for `TextInput` date inputs to ensure `keep-label-up` is applied by default.

## [0.0.71] - 2026-03-24

### Added

- Added `native?: boolean` prop to `SelectInput`:
  - `true` (default): keeps native `<select>` behavior.
  - `false`: enables custom options UI rendered from a `TextInput` + listbox.
- Added keyboard UX for non-native `SelectInput`:
  - `ArrowUp` / `ArrowDown` to move highlighted option.
  - `Enter` to open/select.
  - `Escape` to close.
- Added keyboard UX for `AutocompleteInput` suggestions:
  - `ArrowUp` / `ArrowDown` to navigate suggestions.
  - `Enter` to select highlighted suggestion.
  - `Escape` to close suggestions.
- Added visual highlighted state for active `SelectInput` option and `AutocompleteInput` suggestion.
- Added `SelectInput` Storybook story: `CustomOptions`.
- Added new form UX tests:
  - `SelectInput.test.tsx` (native default + keyboard navigation in non-native mode).
  - `AutocompleteInput.test.tsx` (keyboard selection with arrows + Enter).

### Changed

- Updated styling guidance in `AGENTS.md`: any Tailwind color `@apply` must be defined only in `src/styles/base-colors.css`.
- Centralized new color-related `@apply` rules for select/autocomplete option states in `src/styles/base-colors.css`.

## [0.0.70] - 2026-03-19

### Added

- New `ColumnVisibilityMenu` component: dropdown with checkboxes to hide/show table columns at runtime (uses `TableColumns` SVG icon).
- New `canHideColumns` prop on `Table`: controls whether the column visibility menu appears in the header toolbar.
- New `canReset` prop on `Table`: renders a reset button (uses `BarsStaggered` SVG icon) that restores filters, sort, and hidden columns to their default values.
- New `hideable` prop on `ColumnType`: columns with `hideable: false` are excluded from the visibility menu.
- New `defaultHiddenColumns` prop on `TableOptionsProvider`: sets initially hidden columns.
- New `hiddenColumns`, `toggleColumn`, `setHiddenColumns`, and `resetTableOptions` in `TableOptionsContext`.
- Exported `BarsStaggered` SVG icon.
- Form inputs now accept `ReactNode` as label.
- 3 new unit tests for `getSortedVisibleColumns` with `hiddenColumns` parameter.
- 10 new integration tests for column visibility toggle and reset button behavior.
- New Storybook stories: `WithColumnVisibility` and `WithColumnVisibilityAndFilters`.

### Changed

- `getSortedVisibleColumns` now accepts an optional `hiddenColumns` array as second parameter.
- `Columns` and `Rows` components consume `hiddenColumns` from `TableOptionsContext` to filter columns at runtime.

## [0.0.69] - 2026-03-11

### Added

- Added consumer docs guides: `docs/usage-guide.md` and `docs/style-customization.md`.

### Changed

- Updated docs compatibility reference to `@sito/dashboard` `0.0.69`.
- Added translation keys reference document for consumer projects.
- `Dropdown` now unmounts its menu when `open` is `false` instead of keeping a hidden menu node.
- `ColumnType.renderHead` is now typed as `() => ReactNode` and is rendered in table headers.
- `TablePropsType.entity` is now optional.

### Fixed

- Prevented `vite-plugin-dts` from emitting declarations for `*.test.*` and `*.stories.*` files.
- Fixed table header filters UX by hiding the filters trigger when no filters are configured.
- Fixed active range filter rendering for falsy values (for example `0` and `0`).
- Fixed `TableOptionsProvider` filter parsing to drop empty values while preserving valid falsy values (`0`, `false`) and to reset/clamp pagination when filters, `pageSize`, or `total` change.
- Fixed filter widgets value normalization for preloaded object values in `SelectWidget` and `AutocompleteWidget`.
- Fixed row sticky action behavior to always receive the row entity and stop click propagation via `Action`.
- Fixed `Action` and selection-bar action button accessibility/semantics (`type="button"` and `aria-label` from tooltip).
- Fixed `FileInput` single-file mode (`multiple={false}`) so it replaces previous selection instead of accumulating files.
- Fixed `FileInput` exported types import path to avoid consumer type-resolution issues.

## [0.0.68] - 2026-03-08

### Added

- Expand/collapse visual indicator for table rows with `onRowExpand`: chevron down (`↓`) when collapsed and chevron up (`↑`) when expanded.
- New Storybook scenario `WithPagination` to exercise table pagination behavior with in-memory paged data.
- New Storybook scenario `WithCompleteFeatures` combining sticky actions, dropdown actions, pagination, single-row expansion, and filters.
- Regression test to ensure the row actions dropdown trigger does not expand/collapse expandable rows.

### Changed

- Updated `AGENTS.md` with expandable-row chevron behavior, actions dropdown propagation expectations, and Storybook scenario references.

### Fixed

- Fixed table UX bug where clicking the row actions dropdown trigger could expand/collapse the row.

## [0.0.67] - 2026-03-01

### Added

- New `Action` component: a single action button that renders as icon-only or icon + label (controlled by `showText`).
- New `Actions` component: renders a `<ul>` list of `Action` buttons from an array of action definitions.
- New `ActionsDropdown` component: an ellipsis (`⋮`) `IconButton` that opens a `Dropdown` containing an `Actions` list.
- New `Ellipsis` SVG icon used internally by `ActionsDropdown`.
- Added `sticky?: boolean` prop to `ActionType`: sticky actions are always visible next to the row; non-sticky actions are collected into the `ActionsDropdown`.

### Changed

- Refactored `Table` row actions: actions are now split into sticky (always visible `IconButton`s) and non-sticky (rendered inside `ActionsDropdown`).
- Updated `README.md` highlights and Exported API section to include `Action`, `Actions`, and `ActionsDropdown`.
- Updated `AGENTS.md` with new section 5 (Actions Components), `ActionType.sticky` documentation, and updated exports reference.

## [0.0.62] - 2026-02-19

### Added

- Added a proper `changelog.md` for release tracking.

### Changed

- Reworked `README.md` to provide consistent and accurate package usage examples.
- Fixed imports to use `@sito/dashboard` as the public entrypoint.
- Corrected `Table` action usage from array literal to callback form: `(row) => ActionType[]`.
- Updated development instructions with valid commands from `package.json`.
- Added explicit sections for project description, development setup, testing, and linting.
- Added extra onboarding sections (`Peer dependencies`, `Additional useful scripts`, and `Contributing`).
