# Frontend conventions

Code conventions for React 19, Inertia, TypeScript, MUI, and Tailwind. Cross-cutting rules live in [index.md](index.md). Backend conventions live in [backend.md](backend.md).

Stack these rules assume: React 19, Inertia, TypeScript, MUI (including Data Grid and Date Pickers), Tailwind 4, React Hook Form, Zod, TanStack Query, Axios, Sonner, Dayjs, Lucide, React Compiler.

## Hard rules

1. **Flat React tree.** Use top-level folders (`pages`, `components`, `hooks`, `api`, `context`, `enums`, `types`, `lib`, `utils`, `theme`). Do not introduce a `modules/` architecture.
2. **Shared folders stay generic.** `theme`, `hooks`, `context`, `api`, `lib`, and `utils` hold reusable code without domain copy or status wording unless the shared piece is intentionally domain-specific (`components/signing/…`).
3. **No barrel files.** Do not create `index.ts` / `index.tsx` that only re-export. Import the concrete file. Exception: an Inertia page entry may be `pages/**/index.tsx` when that file is the `Page` component.
4. **Import concrete files.** Never barrels. Pages do not import other pages; shared UI lives under `components/`.
5. **Pages are leaves.** Only the Inertia resolver loads `pages/**`. `partials/` are not routes.
6. **Colocate page-only UI.** Page-only pieces live in that page’s `partials/`. Shared UI goes in `components/` (optionally nested by area, e.g. `components/signing/`).
7. **Every server query and mutation has a React Query hook.** No ad-hoc `axios` or `useEffect` fetching in components.
8. **Zod on the client; Laravel on the server.** Client schemas map onto Laravel / `JsonWrapper` validation errors.
9. **Toasts are Sonner only.** No second snackbar or toast system.
10. **Icons are Lucide only.** Do not add MUI Icons.
11. **Admin lists use the Data Grid kit.** No plain MUI `Table` for resource lists.
12. **Gate the UI like the backend.** Row actions and create, edit, and delete controls use the same permission abilities the endpoint enforces. The server stays authoritative.
13. **File names are kebab-case.** `use-city-search.ts`, `personal-information-form.tsx`.
14. **Every Inertia page default-exports `Page`.** `export default function Page() { }`. The file path names the screen.
15. **Do not comment the obvious.**
16. **Arrow functions only**, except Inertia pages (`export default function Page`) and generated or third-party code.
17. **At most one small helper in a component file.** Two or more helpers move to a sibling kebab-case module under `utils/` or next to the feature files.
18. **Do not add UI or browser tests, and do not browser-verify UI**, unless asked. The user judges whether the UI is working.
19. **A single-trigger dialog owns its opener.** The control, open state, and dialog live in the same file and use `useDialog` (`hooks/use-dialog`). Do not lift `open` / `onClick` to a parent or add a sibling that only forwards `onClick`.
20. **Many-trigger dialogs use the shared dialog store.** `createDialog<Payload>('unique.name')` once at module scope, one `DialogProvider` (`context/dialog`), open from actions via that hook. No provider per dialog, no `ref` / `useImperativeHandle`, no `onOpen` through column defs.
21. **Every dialog has a top-right close, and no MUI `DialogActions`.** Use `DialogHeader` (`components/dialog-header`). Disable the close while a blocking action is pending. Action buttons are the last children of `DialogContent`, in `className="mt-4 flex w-full gap-4"`, each `fullWidth`.
22. **Navigation is server-owned.** Render the shared Inertia nav prop. Do not keep a client-side item catalog. Visibility uses the same permission as the destination route.
23. **Dates and times are Dayjs only.** Import from `@/lib/dayjs`. Use `isBefore`, `isAfter`, `isSame`, `add`, `subtract`, `diff`, and `format`. Do not use `Date`, `Date.now()`, `valueOf()`, or hand-rolled millisecond durations.
24. **Balance vertical and horizontal space.** Do not ship a tall narrow block that leaves the content width empty, or a wide empty band. Prefer full-width rows, horizontal groups, and grids when items can sit side by side.
25. **Avoid prop drilling.** Own data at the provider, page, or hook that already has it. Pass props only to the component that renders or acts on them.
26. **Breadcrumbs first, with back.** A page that shows a trail renders the shared breadcrumbs component first in the page body. It includes a back control to the nearest previous crumb that has a route. Titles come after the trail.
27. **Consumer-facing UI is mobile-first.** Design the small viewport first, then enhance at larger breakpoints. Do not ship desktop-only chrome without a touch-friendly path.
28. **No nested ternaries.** A single flat ternary is fine. Nested or chained `? :` is not. Use `if`, an early return, a helper, or a lookup.
29. **Prefer simplicity over new abstractions.** Do not add helpers, utilities, providers, or compound component maps unless the flow is non-trivial or the same step is reused in several places.
30. **Component props are a named interface.** `interface ComponentNameProps`. Do not use `type Props`, `interface Props`, or an inline parameter type.
31. **Do not ship ceremony that does not help the user.** Drop extra pickers, deep links, and secondary pipelines that add steps without a clear job.
32. **One React component per file** under `components/` and page `partials/`. Exceptions: a single-trigger dialog keeps its opener in the same file; a step may colocate a private `*Fields` sibling used only by that step.
33. **Event handlers are named functions in the component body.** `const handleClick = () => { … }` then `onClick={handleClick}`. A tiny no-arg forward of an already-named function (`onClick={dialog.openDialog}`) is fine.
34. **Card-like surfaces are MUI `Card` + `CardContent`.** Do not rebuild card chrome on `Box`. Nested wells, dashed dropzones, dialog footers, alerts, and hairline splitters stay `Box` or `Alert`.
35. **These files override skills.** On conflict, follow [index.md](index.md), this file, and [backend.md](backend.md).
36. **Layout utilities are Tailwind `className`, never MUI `sx`.** Static `display`, flex, alignment, `gap`, padding, margin, width, height, overflow, and simple radius or border go on `className`. **`sx` is only for** theme colors, values from JS or layout constants, Typography `fontWeight` / `lineHeight` when Emotion owns the property, scroll-area flex collapse (`flex: '1 1 0'`, `height: 0`, `minHeight: 0`), and slots that only accept `sx`. MUI `sx={{ mt: 2 }}` is 16px, which is Tailwind `mt-4`. When Emotion owns the property, the Tailwind utility needs `!` (`px-4!`, `mb-4!`). Never enable MUI CSS layers to make Tailwind win globally. See [MUI and Tailwind](#mui-and-tailwind).

## Tree

```
resources/ts/
  app.tsx
  pages/           # Inertia page entries only
  components/      # shared and area UI (e.g. signing/, forms/)
  hooks/
  api/
  context/
  enums/           # PHP enum mirrors
  types/
  lib/             # third-party wrappers (axios, zod, toast/sonner, …)
  utils/           # pure helpers
  theme/
```

| Alias | Maps to          |
| ----- | ---------------- |
| `@/*` | `resources/ts/*` |

Omit empty top-level folders until needed. Nest under an area only when it clarifies ownership (`pages/signing/…`, `components/signing/…`).

| Kind               | Where                                              |
| ------------------ | -------------------------------------------------- |
| Inertia page entry | `pages/<screen>.tsx` or `pages/<screen>/index.tsx` |
| Page-only UI       | `pages/<screen>/partials/*`                        |
| Shared UI          | `components/` (optional area subfolder)            |
| Data layer         | `api/`, `hooks/`, schemas next to the feature      |
| Library wrappers   | `lib/`                                             |
| Pure helpers       | `utils/`                                           |

- A screen with partials uses `pages/<screen>/index.tsx` plus `partials/`. A screen without partials may be a single file.
- The Inertia glob excludes `**/pages/**/partials/**`.
- Do not keep unused placeholder pages or components.

## Data fetching

| Concern                 | Approach                       |
| ----------------------- | ------------------------------ |
| Full page               | Inertia                        |
| JSON (`JsonWrapper`)    | Axios inside React Query hooks |
| Reads, lookups, polling | `useQuery` in `hooks/`         |
| Writes                  | `useMutation` in `hooks/`      |

- Components call hooks; hooks call `api/`; `api/` calls Axios.
- Invalidate query keys on purpose after mutations.
- Inertia props are valid for first paint. Use React Query when the product needs a client cache.
- **`created_at` from our models is `string`, not `null | string`.** Format it directly. Vendor payloads the framework still types as nullable stay `null | string`.
- **Required nested relations are objects, not `| null`.** Read `row.owner.name`. Keep `| null` only for fields the schema allows to be empty.
- Name mutation instances with a `Mutation` suffix: `createRecordMutation`.
- **One hook per file.**

## Forms

- React Hook Form + Zod (`@hookform/resolvers`).
- Shared `Form` / `FormStep` use `mode: 'onTouched'` and `reValidateMode: 'onBlur'`.
- Schemas live next to the feature (or under a small `schemas/` folder). Field names match the backend 1:1.
- Map `JsonWrapper` `errors` (`Record<string, string[]>`) onto React Hook Form field errors.
- Toast the envelope `message`. Field errors stay on inputs.
- Submit with `mutateAsync(payload, { onError, onSuccess })`. Map 422 inside `onError`. Use `try/catch` only when the caller must return a local result; keep mapping and toasts in the mutation callbacks.

```ts
await someMutation.mutateAsync(values, {
	onError: (error) => {
		if (error.response && error.response.status === 422) {
			mapValidationErrors(error.response.data.errors as Errors, methods);
		}
	},
	onSuccess: (response) => {
		ToastManager.success(response.message);
	},
});
```

## MUI and Tailwind

- MUI for components. Tailwind for layout. No MUI `Stack`. Multi-column field rows use MUI `Grid`. A flex row uses `Box` plus Tailwind (`className="flex …"`). Prefer parent `gap-*` over stacked margins.
- Tailwind v4 only. No deprecated v3 utilities. Light theme only; do not add `dark:` variants.
- Import components from the package barrel: `import { Box, Typography } from '@mui/material'`. Do not deep-import `@mui/material/Box`. Subpaths under `@mui/material/styles` and locales stay fine.
- Spacing is a multiple of 8px. Tailwind steps `2` / `4` / `6` / `8` (`gap-2` = 8px, `gap-4` = 16px). Avoid `gap-1`, `gap-3`, `gap-5`, `py-1.5`. Keep MUI `cssVarPrefix` as `'mui'`.
- Stacked fields default to at least 16px (`gap-4` or Grid `spacing={2}`). Page `h3` titles get 32px below (`className="mb-8!"`).
- Dates: Dayjs from `@/lib/dayjs`. Date pickers use `AdapterDayjs`.
- Every labeled action button gets a Lucide `startIcon` at `size={18}`. Icon-only `IconButton`s, filter triggers, and section chips are exempt.

### Emotion vs Tailwind

`StyledEngineProvider injectFirst` injects Emotion first, but Tailwind v4 utilities live in `@layer utilities`, so they lose to Emotion on the same property. Do not enable MUI `enableCssLayer`. When the utility must land on the MUI node, mark it important.

| MUI component                            | Tailwind needs `!` when overriding                                                    | Usually fine without `!`                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `ButtonBase`                             | `flex!`, `grid!`, `items-*!`, `justify-*!`, `p*!`, `gap-*!`, `rounded-*!`, `min-h-*!` | `w-full`, `relative`, `text-left`                  |
| `Button`                                 | `p*!`, `rounded-*!`, `min-h-*!`, `min-w-*!`                                           | `flex`, `gap-*`, `items-*`, `w-full`               |
| `IconButton`                             | `p-*!`, `m-*!`, `rounded-*!`                                                          | color via `sx`                                     |
| `Typography`, labels, `Link`             | `m-*!`, `mt-*!`, `mb-*!`                                                              | `flex`, `gap-*`, `truncate`; prefer parent `gap-*` |
| `ListItemButton`, `MenuItem`, `ListItem` | `p*!`, `min-h-*!`, `rounded-*!`                                                       | `flex`; use `gap-*!` when the theme also sets gap  |
| `CardContent`                            | `p-*!` when changing padding                                                          | `flex`, `flex-col`, `gap-*`, `h-full`              |
| `DialogContent`, `DialogTitle`           | `p-*!` when changing padding                                                          | `flex`, `flex-col`, `gap-*`                        |
| `Container`                              | `px-*!` when changing padding                                                         | `flex`, `gap-*`                                    |
| `Chip`, `Fab`, `Tab`                     | `p*!`, `h-*!`, `min-h-*!`, `rounded-*!`                                               | —                                                  |
| `TableCell`                              | `p*!`                                                                                 | —                                                  |
| `Box`, plain DOM                         | —                                                                                     | all utilities                                      |

Before finishing UI work: move static flex, gap, spacing, and size out of `sx` onto `className`, and add `!` when the table says Emotion owns that property.

## Resource CRUD

Pair with [backend.md](backend.md) resource CRUD.

### List

- Inertia list page plus the Data Grid kit (provider, toolbar, grid).
- An actions column for the row operations.
- Each action is wrapped in `<Can permission={ability} when={…}>` (`components/can-gate` or `permissions/can-gate`) for the same ability the backend checks. `when` is a domain rule evaluated before the permission. Do not invent a second permission matrix.
- Mutations refresh through React Query hooks.

Toolbar when the list has filter configuration:

| Filters | Search row                                                         | Applied-filters row | Filters row                                                          |
| ------- | ------------------------------------------------------------------ | ------------------- | -------------------------------------------------------------------- |
| Yes     | `SearchBar` alone                                                  | `AppliedFilters`    | `FiltersList` on the left; create action and `SyncData` on the right |
| No      | `SearchBar` on the left; create action and `SyncData` on the right | omit                | omit                                                                 |

Do not render `AppliedFilters` or `FiltersList` when there is no filter configuration. Do not put the create action on an empty filters row.

### Create and edit

| Complexity                      | UI                              |
| ------------------------------- | ------------------------------- |
| Short form                      | Dialog opened from the list     |
| Long, multi-step, or heavy form | Dedicated create and edit pages |

- Dialogs use `FormDialog` (`components/forms/form-dialog`): fixed cancel and submit, `reset()` on close and success, block dismiss while pending.
- Prefer `CreateXDialog` / `EditXDialog`. Do not use an `isEdit` boolean.
- Create-on-list is a single trigger. Edit or view from a grid row is many triggers.
- An edit dialog does not fetch the record. The opener passes the row. Put the fields the form needs on the list payload.

### Dialogs

Dismiss paths: top-right X, footer cancel or close when there is a footer, and backdrop click. Use `DialogHeader`. Lucide `X`, `aria-label` for close. Disable them while a blocking action is pending.

```tsx
<DialogContent className="flex flex-col gap-4">
	{/* body */}

	<Box className="mt-4 flex w-full gap-4">
		<Button fullWidth onClick={handleClose} variant="outlined">
			Cancel
		</Button>
		<Button fullWidth onClick={handleSubmit} variant="contained">
			Save
		</Button>
	</Box>
</DialogContent>
```

Single trigger: trigger and dialog in the same file, `useDialog` inside, `<Can>` on the trigger in that file. The parent only mounts `<CreateRecordDialog … />`.

```tsx
export const CreateRecordDialog = ({
	formOptions,
	onSuccess,
}: CreateRecordDialogProps) => {
	const dialog = useDialog();

	return (
		<>
			<Can permission={Permission.RECORDS_CREATE}>
				<Button onClick={dialog.openDialog} variant="contained">
					Create
				</Button>
			</Can>

			<FormDialog
				onOpenChange={(open) => {
					if (!open) {
						dialog.closeDialog();
					}
				}}
				open={dialog.isOpen}
				title="Create record"
			>
				<RecordFormFields formOptions={formOptions} />
			</FormDialog>
		</>
	);
};
```

Many triggers: `createDialog` at module scope, one `DialogProvider` around the list, the dialog mounted once, row actions call `open(row)`.

```tsx
export const useEditRecordDialog = createDialog<RecordListRow>('records.edit');

export const EditRecordAction = ({ record }: EditRecordActionProps) => {
	const { open } = useEditRecordDialog();

	return (
		<IconButton onClick={() => open(record)}>
			<Pencil size={18} />
		</IconButton>
	);
};
```

```tsx
<DialogProvider>
	<DataGrid columns={columns} />
	<EditRecordDialog formOptions={formOptions} onSuccess={refetch} />
</DialogProvider>
```

Delete always confirms through `useConfirmationDialog` (`context/confirmation-dialog`) before the destroy mutation, then toasts and invalidates the list.

## Exports and naming

| Kind                              | Rule                                                   |
| --------------------------------- | ------------------------------------------------------ |
| Inertia page                      | kebab-case path; `export default function Page`        |
| Page partial                      | named export under `pages/<screen>/partials/`          |
| Components, hooks, utils, schemas | named exports, arrow functions, one component per file |
| Component props                   | `interface ComponentNameProps`                         |
| React Query hook                  | one hook per file; `use-<domain>-<action>.ts`          |
| Zod schema                        | named, colocated                                       |
| Helpers (two or more)             | sibling file                                           |

## Permissions

- Mirror `PermissionEnum` / `RoleEnum` string values in `enums/` or `permissions/`.
- Share the authenticated user’s permissions on the Inertia auth prop (`getAllPermissions()`).
- Navigation is the server-filtered Inertia prop, not a `<Can>` wrapper per item. Active item comes from the Inertia page URL.
- Gate controls with `<Can permission={…} when={…}>`. `when={false}` renders the fallback and does not consult permissions. Use `can()` when a boolean is needed outside JSX.
- Every control that calls a gated endpoint is hidden when the permission is missing.

## Component props

```tsx
interface CreateRecordDialogProps {
	formOptions: RecordFormOptions;
	onSuccess: () => void;
}

export const CreateRecordDialog = ({
	formOptions,
	onSuccess,
}: CreateRecordDialogProps) => {
	// …
};
```

1. Always an `interface`, never a `type` alias, for component props.
2. Name is `ComponentName` + `Props`. The Inertia page uses `PageProps`.
3. Do not write `({ foo }: { foo: string })`.
4. Extending is fine: `interface SearchBarProps extends Omit<TextFieldProps, 'onChange'> { … }`.
5. Shared props used by several components live in the feature `types/` file under the same `*Props` name.

## React 19

- `ref` is a normal prop. Do not use `forwardRef`.
- Read context with `use()`, not `useContext()`.
- React Compiler is on. Do not add `memo`, `useMemo`, or `useCallback` unless a measured hot path still needs them.

## React behavior

1. Do not define components inside components.
2. Derive during render. Do not copy props into state with an effect.
3. Interaction logic lives in event handlers, not in an effect that watches a submitted flag.
4. Use functional `setState` when the next value depends on the previous one.
5. Use `toSorted()` / `toReversed()` / `toSpliced()`. Do not mutate with `.sort()` or `.reverse()`.
6. `{count > 0 ? <Badge /> : null}`, not `{count && <Badge />}`.
7. Independent async work uses `Promise.all`. Sequence `await` only when the next call needs the previous result.
8. Do not fetch in `useEffect`.
9. MUI imports stay on the package barrel.

## Inertia and routes

- In-app navigation uses `<Link>` from `@inertiajs/react` or `router.visit`. Do not use a raw `<a href>` for a named route.
- JSON mutations stay Axios + React Query. Do not switch those to Inertia `<Form>` / `useForm` unless the request is a full document visit.
- Resolve a named application route with `import { route } from 'ziggy-js'` at the call site: `route('sign.language.update')`. Do not pass that URL from the server as an Inertia prop. A URL prop is only for a value the client cannot build, such as a presigned file, an external redirect, or a tenant asset.
- Blade exposes the route list with `@routes(json: true)` so the imported helper can read it. Do not hardcode paths. Do not run `ziggy:generate` or commit a generated Ziggy module.

The resolver in `resources/ts/app.tsx` maps `Inertia::render('signing/documents')` to `pages/signing/documents.tsx` or `pages/signing/documents/index.tsx`. The glob loads `./pages/**/*.tsx` and excludes `**/partials/**`. Blade loads only `app.tsx`.

## Closed catalogs

PHP backed enums are the source of truth. Mirror each catalog the UI compares or validates with a const object and a derived value type.

```ts
/** Mirrors App\Enums\RecordStatusEnum. Keep in sync with the PHP enum. */
export const RecordStatus = {
	DRAFT: 'draft',
	PUBLISHED: 'published',
} as const;

export type RecordStatusValue =
	(typeof RecordStatus)[keyof typeof RecordStatus];
```

1. Use the const member in app code. The string literal lives only inside the enum module.
2. Enums live in `enums/<name>.ts`. Auth abilities stay in `permissions/` when that folder exists.
3. API payloads use `FlatEnumOf<T>` (`types/flat-enum`) so `value` is the mirrored type when that helper exists.
4. Zod receives the const members: `z.enum([RecordStatus.DRAFT, RecordStatus.PUBLISHED])`.
5. When PHP adds or renames a case, update the mirror in the same change.

## Avoid

| Smell                                         | Prefer                                                        |
| --------------------------------------------- | ------------------------------------------------------------- |
| `modules/` domain architecture                | Flat `pages` / `components` / `hooks` / …                     |
| Unused placeholder pages or components        | Delete them                                                   |
| Axios in `useEffect`                          | React Query hook                                              |
| MUI `Table` for admin lists                   | Data Grid kit                                                 |
| Update via `PUT`                              | `PATCH`                                                       |
| Silent delete                                 | Confirmation dialog, then the destroy mutation                |
| Filter chrome on a list with no filters       | Create action beside `SearchBar`                              |
| `isEdit` dialog                               | `CreateXDialog` / `EditXDialog`                               |
| Fetching a row only to hydrate an edit dialog | Pass the row from the list                                    |
| MUI Icons or a second toast library           | Lucide and Sonner                                             |
| Deep `@mui/material/Box` imports              | Barrel import                                                 |
| Spacing of 4, 12, or 20px                     | Multiples of 8px                                              |
| Raw enum string comparisons                   | Mirrored const member                                         |
| Nested ternaries                              | `if`, early return, or a lookup                               |
| Page-only UI in shared `components/`          | `pages/<screen>/partials/`                                    |
| Hardcoded URL paths                           | `route()` from `ziggy-js`                                     |
| Named-route URL passed as an Inertia prop     | `route('sign.language.update')` from `ziggy-js`               |
| Named page components (`Login`, `Welcome`)    | `export default function Page`                                |
| `function Foo()` outside pages                | Arrow functions                                               |
| `type Props` / inline props                   | `interface ComponentNameProps`                                |
| `useContext` / `forwardRef`                   | `use()` / `ref` as a prop                                     |
| Component defined inside a component          | Module-level component                                        |
| `.sort()` on props or state                   | `.toSorted()`                                                 |
| Inline `onClick={() => …}`                    | Named `handle*` in the component body                         |
| Layout utilities in `sx`                      | Tailwind `className`, with `!` when Emotion owns the property |
| `created_at: null \| string` on our models    | `created_at: string`                                          |
| Optional `?` on a required relation           | The relation is present; read it with `.`                     |
