# Supabase for Backend

Chose Supabase (Postgres-based, free tier, GitHub Pages compatible) over Firebase and localStorage. Supabase was picked because: Postgres is more flexible for future schema changes, it doesn't lock data into a proprietary document store, and the auth + database are in one place. Firebase was the main alternative — it's more mature but data lives in Firestore which is harder to migrate away from. localStorage was rejected because the user wants cross-device sync.
