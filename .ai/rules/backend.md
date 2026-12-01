# Backend conventions

Code conventions for a Laravel + Inertia application. Cross-cutting rules live in [index.md](index.md). Frontend conventions live in [frontend.md](frontend.md).

## Hard rules

1. **Controllers have no helper methods.** No private methods. Public methods are the HTTP resource actions (`index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, plus extras such as `dataSource`) and actions that operate on that same resource (`publish`, `finish`, …). Register those on the **same** controller. Do not create a dedicated controller for an action that belongs to an existing resource.

2. **A UseCase exposes only `public static function run(...)`.** No other methods. One class is one use case.

3. **An Action exposes only `public static function handle(...)`.** No other methods. No traits on Actions.

4. **Do not invent thin wrappers.** If a class only forwards to a Service, query, or helper, delete it and call that layer from the controller.

5. **Do not over-abstract a short flow.** A few lines stay in the controller. A UseCase, Action, or FormRequest that exists only to match a stack is wrong. Do not add tables, pivots, or endpoints that exist only to support UI ceremony.

6. **Validation lives in the controller layer** (`FormRequest` or `$request->validate()`). UseCases execute; they do not validate.

7. **Never accept resource ids in the request payload.** The database generates them.

8. **Do not create tests unless asked.** Never `RefreshDatabase`, `DatabaseMigrations`, or `migrate:fresh`. Never run tests against the development database. When tests are asked, use sqlite `:memory:` or an explicit testing database only. Do not write UI or browser tests unless asked.

9. **Every JSON response body uses `JsonWrapper`.** Route file does not matter. Do not return ad-hoc `response()->json([...])`. Exempt: Inertia document responses and binary or file streams.

10. **Exceptions go through `App\Exceptions\ExceptionHandler`.** Controllers, UseCases, Actions, and Services throw. They do not catch and return error JSON or error arrays. The handler maps failures to `JsonWrapper` when the client expects JSON. A page `404` redirects: authenticated users to their home route, guests to `login`.

11. **Change only what was asked.** Do not refactor, rename, or redesign surrounding code.

12. **Do not change application dependencies or add new top-level `app/` folders** without approval. `Actions`, `UseCases`, `Services`, and `DTOs` are approved.

13. **Actions and UseCases return `App\Entities\Result`.** `handle` and `run` never return a raw model, array, `void`, or an ad-hoc success or error shape.

14. **Closed catalogs are enforced in PHP.** Backed enums, validation, and casts. Never a database `ENUM`, a check constraint for catalog values, or `$table->enum(...)`. Store a plain `string` (or another scalar) and cast or validate in PHP.

15. **Do not comment the obvious.** Comment only when the why, or a non-obvious constraint, is not clear from the code.

16. **Do not add alter-table migrations while the app is still in development.** If a table’s spec changes, edit its original `create_*` migration. No `Schema::table` follow-ups, backfills, or dual-path old-row logic.

17. **Never use database cascade deletes.** No `cascadeOnDelete()` or `onDelete('cascade')` on application foreign keys. `destroy` deletes related rows in application code, in FK-safe order, inside a transaction. Vendor migrations are the exception.

18. **Prefer `app(SomeClass::class)` over injection.** Inject only when that same class uses the collaborator in more than one method. Do not inject a dependency only to forward it into `UseCase::run` or `Action::handle`. Those methods stay static and resolve services with `app()` inside the method.

19. **Multi-step and batch UseCases log the process.** Imports, exports, and any UseCase that parses files, matches many rows, writes in bulk, or notifies afterward emit structured `Log` entries. Use a stable `process` context key and the ids the flow already has. Log stage boundaries at `info` (started, parsed, matched, written, notified, finished) and per-item or early failures at `warning` (`error` when the whole run aborts). Include keys that identify the row. Do not dump file contents. A thin CRUD UseCase does not need stage logging.

20. **These files override skills.** On conflict, follow [index.md](index.md), this file, and [frontend.md](frontend.md).

## Surfaces

| Surface               | When                                                       | Auth                                                                                | Response                                                           |
| --------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Inertia (primary)** | Pages and form posts that stay in the document flow        | Session + roles/permissions                                                         | `Inertia::render`, `to_route`, `back`                              |
| **JSON**              | Any endpoint whose body is JSON, in `web.php` or `api.php` | Session cookies for the same-origin SPA; token auth only for a real external client | `JsonWrapper` (+ Eloquent Resource when the payload is structured) |

Shared domain work (UseCase, Action, Service, Eloquent) is surface-agnostic. Controllers adapt HTTP.

```
Route
  → FormRequest (non-trivial validation; optional toDto())
     or $request->validate() in the controller (tiny payload)
  → Controller
       Gate::authorize / policy / permission middleware
       UseCase::run / Action::handle / Service / Eloquent
       Inertia::render | redirect | JsonWrapper (+ Resource) | stream
```

Do not add FormRequest `messages()` for stock framework rules. The active locale’s `validation.php` `attributes` supply the field name. If the same extra sentence is used in more than two places, put it in that locale’s `validation.php` `custom` and load it with `__()`. Otherwise write it inline.

## Layering

| Situation                                                     | What to do                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------- |
| A few lines (simple read or write)                            | Stay in the controller. No UseCase.                           |
| Non-trivial prerequisites, side effects, or orchestration     | `UseCase::run` (DTO when the write input is non-trivial)      |
| The same focused step is used in more than about three places | Action (`handle`)                                             |
| Reusable I/O, several methods, or private helpers             | Service (instance methods)                                    |
| Tiny pure util used in several places                         | Function in `app/helpers.php` or a class under `app/Support/` |
| Non-trivial or shared validation                              | FormRequest (+ `toDto()` when a UseCase needs a DTO)          |
| One or two fields                                             | `$request->validate()` in the controller method               |
| Inertia page props                                            | Arrays or Resources-as-arrays; keep props explicit            |
| JSON show, edit, search row, or paginated list                | Eloquent API Resource                                         |

Canonical long write: **Request → DTO (`toDto()`) → UseCase::run → Action::handle**. Add an Action only when reuse or focus justifies it.

| Prefer           | When                                                               |
| ---------------- | ------------------------------------------------------------------ |
| Controller only  | Short Eloquent or HTTP glue                                        |
| UseCase          | One multi-step business operation                                  |
| Action           | One focused, reusable step                                         |
| Service          | Multi-method I/O, private helpers, PDF, mail, or storage pipelines |
| Helper / Support | Tiny shared util that is not worth a Service                       |

A UseCase that only delegates to a query or service does not belong. Call that layer from the controller. Do not share one UseCase class across several endpoints. Keep `run()` and `handle()` static.

## Controllers

- Public HTTP methods only: authorize → validate or `toDto` → call → respond.
- Instance authorization is `Gate::authorize(...)`. Never `$this->authorize(...)`. Permission middleware (`can:`) covers global abilities.
- On an authenticated route, pass `$request->user()` through. Do not add `instanceof User`, a null check, or `abort(403)` only to prove the session user exists. Keep an explicit user check only on routes that are not behind `auth`.
- Group controllers by concern (`Auth\`, and further namespaces when the product has separate portals). JSON-focused controllers may live under `Api\`. A web controller may still return `JsonWrapper`.
- Resource CRUD controllers implement `Illuminate\Routing\Controllers\HasMiddleware` and declare authorization in `public static function middleware(): array`.

```php
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class RecordController implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('can:'.PermissionEnum::RECORDS_VIEW->value, only: ['index', 'show', 'dataSource']),
            new Middleware('can:'.PermissionEnum::RECORDS_CREATE->value, only: ['create', 'store']),
            new Middleware('can:'.PermissionEnum::RECORDS_UPDATE->value, only: ['edit', 'update']),
            new Middleware('can:'.PermissionEnum::RECORDS_DELETE->value, only: ['destroy']),
        ];
    }
}
```

## Resource CRUD

| Action               | Verb             | Typical route                     | Method                          |
| -------------------- | ---------------- | --------------------------------- | ------------------------------- |
| List page            | `GET`            | `/admin/records`                  | `index`                         |
| List JSON            | `GET`            | `/admin/records/data-source`      | `dataSource`                    |
| Create form data     | `GET`            | `/admin/records/create`           | `create`                        |
| Store                | `POST`           | `/admin/records`                  | `store`                         |
| Show                 | `GET`            | `/admin/records/{record}`         | `show`                          |
| Edit form data       | `GET`            | `/admin/records/{record}/edit`    | `edit`                          |
| Update               | **`PATCH`**      | `/admin/records/{record}`         | `update`                        |
| Destroy              | `DELETE`         | `/admin/records/{record}`         | `destroy`                       |
| Same-resource action | typically `POST` | `/admin/records/{record}/publish` | `publish` on `RecordController` |

- Prefer resource route names (`records.index`, `records.store`, `records.update`).
- Updates use `PATCH`, not `PUT`.
- Route parameter names match the route-model binding.
- JSON mutations return `JsonWrapper`. Inertia `index` / `show` return `Inertia::render`.
- Nested children get their own controllers under the parent route scope, not a second top-level resource, when they are configuration of the parent.
- Prefer permission middleware when the ability is global for that action. Use a policy or `Gate::authorize(...)` when the check is per instance. Ability names match what the frontend checks.
- Policies live in `app/Policies/`. Missing permission is **403**.
- No private helpers. Do not wrap a trivial delete or update in a UseCase.

## Form requests and DTOs

- Namespaces: `App\Http\Requests\{Concern}\…`, `App\DTOs\{Domain}\…`.
- `authorize()` returns `true` when auth is done by route middleware or `Gate::authorize` in the controller.
- Array rules: `['required', 'string', …]`.
- Share reused rules with a trait under `app/Http/Requests/Concerns/`.
- DTO: `final readonly` with promoted camelCase properties. Data only. No Session, Cache, Request, Eloquent, or HTTP dependencies. No `fromSession`, `store`, persistence `toArray`, or infrastructure factories on the DTO.
- `toDto()` lives on the FormRequest. Do not PHPDoc the `$this->validated()` shape; `rules()` already defines it. Optional keys use `$data['field'] ?? null`. Do not add a private coalescing helper for that.
- Create a FormRequest for several fields, custom rules, shared rules, or a `toDto()`. One or two simple fields stay as `$request->validate()` in the controller.
- Store the DTO instance in session or cache, not a hand-built array of its fields. Keep `session.serialization` as `php`. Read with `session()->get` / `Cache::get` and treat a missing or wrong type as absent (`instanceof` or `null`). Keys live with the HTTP concern that owns the flow (for example a constant on the FormRequest), not on the DTO.

## Actions, UseCases, Services

- Actions: `app/Actions/`. Only `public static function handle(...)`. Returns `App\Entities\Result`. No other methods, no traits. If the logic needs helpers or a trait, it is a Service.
- UseCases: `app/UseCases/{Domain}/`. Only `public static function run(...)`. Returns `App\Entities\Result`. One class, one operation.
- Services: `app/Services/`. Domain-general method names. Multi-step PDF, mail, or storage work with private helpers stays a Service.

## Authorization

- Roles and permissions are PHP enums (`App\Enums\RoleEnum`, `App\Enums\PermissionEnum`), never hardcoded strings. The role → permission matrix lives on `RoleEnum::permissions()` and is seeded from there.
- Prefer permission checks over role-name checks.
- Ability names are `resource.action`. Use a CRUD verb when it fits, and a domain verb when it does not.
- `view` is one record. `view_any` is the list.
- Ownership is a policy, not a separate `*.own` permission.
- Wrong ownership or a missing permission is **403**, unless hiding existence is an explicit security requirement.
- Business-state rules (editable, window open, prerequisites complete) live in the UseCase or Action, not in the policy.

## Responses

### Inertia

- Named routes and `to_route()` / `route()` for redirects and for URLs sent outside the browser.
- Do not put a named-route URL in an Inertia prop. The client resolves it with Ziggy `route()`. A prop may carry a URL the client cannot build, such as a presigned file, an external redirect, or a tenant asset.
- Flash a success or error message when it helps.
- Share only what pages need (auth user, flash, a catalog that is truly global).
- Navigation is built on the server, filtered by the same permission as the destination route, and shared as an Inertia prop. Do not keep a second item list in the client layout. Items with no permission are visible to every authenticated user of that area.

### JsonWrapper

Class: `App\Http\Responses\JsonWrapper`. Codes: `App\Enums\JsonWrapperResultCodeEnum`.

```json
{
	"code": "ok",
	"message": "…",
	"data": {}
}
```

Validation error:

```json
{
	"code": "validation_error",
	"message": "…",
	"data": null,
	"errors": {
		"email": ["…"]
	}
}
```

```php
return JsonWrapper::ok()
    ->withData($payload)
    ->withMessage('…');

return JsonWrapper::fail()
    ->withCode('authorization_error')
    ->withMessage('…')
    ->withStatus(403);
```

| Field     | Role                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| `code`    | Stable machine id (`ok`, `validation_error`, `authorization_error`, or a domain code) |
| `message` | Human-readable, toast-ready                                                           |
| `data`    | Success payload, or `null` on a typical failure                                       |
| `errors`  | Field errors on validation. Not stuffed into `data`                                   |

- No `success` boolean. Use HTTP status plus `code`.
- Binary download is a stream, not an envelope.
- Do not build error envelopes in controllers for thrown failures. Throw and let the handler respond.

`ExceptionHandler` is registered from `bootstrap/app.php`. It renders `JsonWrapper` when `$request->expectsJson()` or the request is under `api/*`. Non-JSON requests fall through to the framework, except a page `404`, which redirects an authenticated user home and a guest to `login`.

## Notifications

Use Laravel notifications: `Notification` classes, `Notifiable`, `mail` and `database` channels, `notify()`, `unreadNotifications`, `markAsRead()`. Persist the inbox with the framework notifications table. Do not add a parallel notifications table or a mark-read API that bypasses `DatabaseNotification`.

## Files

Store uploads through a Service. Authorize view and download, then stream the file. Do not put file bytes in Inertia props.

## Enums

- Class name ends with `Enum`.
- Cases are `SCREAMING_SNAKE_CASE`. Values are English slugs stored in the database.
- Human labels live in `getLabel()` / `message()` or in the UI, not in the case name or the backed value.
- An official external code may be a value when it is the canonical code.
- Migrations use plain `string` columns.

## Models

Hand-written `@property` / `@property-read` on `App\Models\*` is the attribute type source.

- **`created_at` is `Carbon`, not `Carbon|null`.** Serialize with `$model->created_at->toIso8601String()`.
- **A required relation is not nullable in PHPDoc.** A `belongsTo` on a non-nullable foreign key, and a `HasOne` the write path always creates with the parent, are `@property-read Related $rel`. Call sites use `->`.
- Leave `|null` when absence is real: nullable foreign keys, relations filled later, `HasMany`, timestamps that can be empty, and vendor models.
- Do not combine `?->` with `??` on the same property. Write `$model->relation->field ?? ''`. Keep `?->` when the chain continues into a method call or the value is used without `??`.

## Migrations

While the app is not in production, schema files are the current spec.

- New tables: `php artisan make:migration create_*_table`.
- A change to a table that already has a `create_*` migration: edit that file. Do not add `add_*_to_*`.
- No backfills and no phased nullable-then-required deploys.
- No `cascadeOnDelete()` on application foreign keys.
- `down()` on a create migration may drop the table.

## Routes

- Web and Inertia in `routes/web.php` (and `routes/auth.php` for auth). JSON in `routes/api.php` when introduced.
- Prefer nested REST-ish paths. Name routes used for redirects, signed URLs, or cross-layer references.
- Middleware: `auth`, portal or type middleware when the product has separate areas, permission middleware, `guest` for auth forms, `signed` for temporary download links.

## Naming

| Kind         | Pattern                                 | Example                                               |
| ------------ | --------------------------------------- | ----------------------------------------------------- |
| Controller   | plural or domain + `Controller`         | `RecordsController`                                   |
| Policy       | singular + `Policy`                     | `RecordPolicy`                                        |
| Form request | `Store` / `Update` / action + `Request` | `StoreRecordRequest`                                  |
| DTO          | `Store` / `Update` / action + `Dto`     | `StoreRecordDto`                                      |
| Action       | verb or noun + `Action`                 | `GenerateRecordPdfAction`                             |
| UseCase      | verb or noun + `UseCase`                | `PublishRecordUseCase`                                |
| Service      | noun + `Service`                        | `RecordFileService`                                   |
| Resource     | noun + role + `Resource`                | `RecordShowResource`                                  |
| Permission   | `resource.action`                       | `records.publish` / `PermissionEnum::RECORDS_PUBLISH` |
| Enum         | singular + `Enum`                       | `RecordStatusEnum`                                    |
| Inertia page | see [frontend.md](frontend.md)          | `pages/<screen>`                                      |

## Identifiers

- User-facing primary keys are ULIDs (`Str::ulid()`), not client-supplied.
- Catalogs, pivots, and history tables may use auto-increment integers.
- Closed catalogs are PHP enums. Open lookup lists are seeded tables.

## Testing

When tests are explicitly asked for:

- Pest feature or unit tests. Factories for models.
- sqlite `:memory:` or a dedicated testing database.
- Never `RefreshDatabase`, `DatabaseMigrations`, or `migrate:fresh` unless the user explicitly asks.
- Prefer `withoutVite()` for Inertia HTTP tests that do not need assets.

## Avoid

| Smell                                             | Prefer                                                  |
| ------------------------------------------------- | ------------------------------------------------------- |
| Database `ENUM` / `$table->enum(...)`             | `string` column + PHP enum                              |
| Helpers on a controller                           | Action, UseCase, Service, or a real helper              |
| Extra methods or traits on an Action              | Only `handle`; otherwise a Service                      |
| Thin Action or UseCase around a Service           | Call that layer from the controller                     |
| FormRequest for one or two fields                 | `$request->validate()` in the controller                |
| UseCase for a few Eloquent lines                  | Stay in the controller                                  |
| One UseCase class for many operations             | One class per use case                                  |
| `run(array $data)` for a non-trivial write        | DTO + `toDto()`                                         |
| Infrastructure methods on a DTO                   | Pure `final readonly` DTO; put and get at the call site |
| Storing a DTO as a field array                    | `session()->put($key, $dto)`                            |
| Catch-and-return error JSON                       | Throw; `ExceptionHandler` → `JsonWrapper`               |
| Ad-hoc `response()->json`                         | `JsonWrapper`                                           |
| Ids in the payload                                | `Str::ulid()`                                           |
| Hardcoded role or permission strings              | `RoleEnum` / `PermissionEnum`                           |
| Client-side navigation catalog                    | Server-built nav shared through Inertia                 |
| Follow-up `Schema::table` during development      | Edit the original `create_*` migration                  |
| `cascadeOnDelete()` on app foreign keys           | Explicit deletes in `destroy`, in a transaction         |
| `$this->authorize(...)`                           | `Gate::authorize(...)`                                  |
| Re-checking `$request->user()` on an `auth` route | Pass the user through                                   |
| `@property Carbon\|null $created_at`              | `@property Carbon $created_at`                          |
| `?->` plus `??` on the same property              | `->` plus `??`                                          |
| Silent multi-step or batch UseCase                | Structured `Log` stages                                 |
