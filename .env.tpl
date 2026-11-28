# Secrets for local runs, as 1Password references. mise injects them per command with
# `2password env run .env.tpl --`, so they never land on disk. Safe to read and commit.
CLERK_SECRET_KEY=op://Agents-macbook/RentNGo Clerk Development Secret Key/credential
RESEND_API_KEY=op://Agents-macbook/RentNGo Resend API Key/credential
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=op://Agents-macbook/RentNGo Mapbox Access Token/credential
