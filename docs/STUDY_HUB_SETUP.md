# Study Hub setup

The built-in Physics lessons and simulations ship with the frontend. They use the existing Classboard sign-in and class selection flow.

## Enable shared resources

1. In Supabase, verify that the existing Classboard schema, account roles, profile class selections and `20261117_homework_visibility.sql` are installed. Study Hub uses the existing `public.my_role()`, `public.can_edit()` and `public.can_see_homework(text)` functions.
2. Review and run `supabase/migrations/20261204_study_hub.sql` in the SQL Editor of the intended Supabase project, or apply it through your existing migration process. Apply it before releasing the frontend with shared resources enabled.
3. Confirm in the intended environment that a reader can see an all-groups resource and their own class-group resources, an editor can revise visible resources and delete their own, and an admin can manage resources across groups.

The migration creates `public.study_resources` with Row Level Security. Authors are assigned from the authenticated session. Editors can change the audience of their own resources, and admins can change any audience. All users with access to a topic can read a class-wide resource. Group-specific resources follow the account’s EC, EE and Math selections. A resource remains available after its author account is deleted, with its author field cleared.

There are no storage buckets, Edge Functions, or new environment variables to configure. If the migration is pending, lessons and simulations still load and the shared section displays a setup message.

## Add a subject or lesson

The subject index is in `src/study/catalog.ts`. Add a catalog subject with stable subject, unit and topic IDs, and keep lesson data grouped under `src/study/`. Existing shared resources use these IDs to attach to lessons, so retain them when updating titles. Lesson formulas use LaTeX. Shared notes use Markdown with inline `$…$` or standalone `$$` blocks, external HTTP(S) links, and optional practice questions with separately entered answers.
