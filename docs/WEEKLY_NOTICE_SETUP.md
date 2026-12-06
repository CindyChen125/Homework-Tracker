# Weekly Notice setup

Apply `supabase/migrations/20261204185000_weekly_notice.sql` in the intended Supabase project after the existing Class News and authenticated class access migrations. Review it and run it in the SQL Editor, or use your existing migration process. The migration creates one table with Row Level Security and uses the existing News Manager permission. It requires no new environment variables.

To delegate Weekly Notice editing, apply `supabase/migrations/20261206120000_weekly_notice_editors.sql` after the original migration. In **People**, find the person's account and enable **Weekly Notice editor**. Turn it off to revoke access. The person can reload the site to see the editing controls. This grant only permits publishing and editing weekly notices. Admins and News Managers can also remove notices.

On Today, an admin, News Manager or Weekly Notice editor can expand **Weekly Notice**, choose **Write notice**, and enter the school week number, start and end dates, and Chinese or English content. **Preview notice** shows the same formatting as the published version. **Publish notice** replaces the previous notice. The expanded section shows **Edit notice** to editors and **Remove notice** to admins and News Managers.

The date range appears in the header. A published notice stays visible to signed-in users until someone replaces or removes it. Without a published notice, the section appears only for people who can publish a notice. Confirm these permissions with a manager and a reader after setup.
