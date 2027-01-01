-- The first version of the application kept its data in the schema "public". It was never in use.
drop table if exists
    public.biggest_category,
    public.category,
    public.category_transactions,
    public.report,
    public.report_categories_over_budget,
    public.transaction,
    public."user",
    public.user_categories,
    public.user_reports;

drop sequence if exists public.hibernate_sequence;
