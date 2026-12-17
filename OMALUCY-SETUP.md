# Omalucy private suggestions

Omalucy can invite a visitor to teach her something she does not know. She uses it in the current chat immediately, then asks permission before submitting it. A visitor can omit their name. Every submission lands as `pending`; review it in the Supabase table editor and change its status only after checking it. Pending suggestions are never loaded into Omalucy's answers.

## Connect private storage

1. Create a Supabase project and run `supabase/migrations/20261123000000_omalucy_submissions.sql` in its SQL editor.
2. Create a Cloudflare account and enable Workers AI. Create a Workers AI API token and copy the Account ID. Add both as Supabase Edge Function secrets named `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never put either value in the portfolio files. The default model is `@cf/google/gemma-4-26b-a4b-it`; optionally set `CLOUDFLARE_MODEL` to another Workers AI chat model.
3. Deploy both `supabase/functions/omalucy-chat` and `supabase/functions/omalucy-submit` with `supabase/config.toml`.
4. Edit `omalucy-config.js` with the project URL and browser publishable key from the Supabase API settings. The file is already loaded by `index.html`.
5. Deploy the site after the Supabase project, both functions, and OpenAI API secret are ready. Until then the config stays blank and Omalucy uses the offline fallback.

The chat function sends recent messages to Cloudflare Workers AI and does not store conversation history in the portfolio database. Its instructions tell the model to follow visitors' language across Nigerian Pidgin, Yoruba, Igbo, Hausa, and code-switching, while asking when a local phrase is unclear instead of inventing a meaning. Workers AI has a daily free allocation of 10,000 Neurons; requests stop when that free daily allocation is used up. The chat works broadly when connected; without its backend, the static portfolio uses the small offline fallback and cannot answer general questions.

The submission function uses Supabase's server-side secret key to insert rows. That secret is never included in the portfolio files. The browser key is publishable and the submissions table has RLS enabled with no visitor read access. The function accepts suggestions only; there is no public review or approval endpoint. Use the Supabase dashboard to inspect submissions and approve/reject them manually. Setting a suggestion's status to `approved` adds it to the reviewed knowledge the AI can use; changing it to `rejected` keeps it out. The review timestamp is set automatically.

Visitor consent is requested before sending a suggestion. The follow-up explains that a supplied name is attached to the suggestion; the name field is optional. Until `omalucy-config.js` is connected, Omalucy keeps the fact only in the current browser chat and tells the visitor it was not saved.

The AI chat reads approved suggestions directly from the private database. Pending and rejected suggestions are excluded. The offline fallback still uses the `knowledge` list in `omalucy.js`.
