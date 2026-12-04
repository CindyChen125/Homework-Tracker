# Weekly Notice setup

Apply `supabase/migrations/20261204185000_weekly_notice.sql` in the intended Supabase project after the existing Class News and authenticated class access migrations. Review it and run it in the SQL Editor, or use your existing migration process. The migration creates one table with Row Level Security and uses the existing News Manager permission. It requires no new environment variables.

On Today, an admin or News Manager can expand **Weekly Notice**, choose **Write notice**, and enter the school week number, start and end dates, and Chinese or English content. **Preview notice** shows the same formatting as the published version. **Publish notice** replaces the previous notice. **Edit notice** and **Remove notice** are available in the expanded section.

The date range appears in the header. A published notice stays visible to signed-in users until someone replaces or removes it. Without a published notice, the section appears only for admins and News Managers. Confirm these permissions with a manager and a reader after setup.
