src/vendor/supabase-2.49.4.js: @supabase/supabase-js 2.49.4 (MIT), one file, made with
  npm i @supabase/supabase-js@2.49.4 esbuild && echo "export { createClient } from '@supabase/supabase-js';" > e.js
  npx esbuild e.js --bundle --minify --format=esm --platform=browser --target=es2020 --define:global=globalThis --outfile=supabase-2.49.4.js
A new version gets a new file name. assets/font: Nunito 700 and 900 (SIL Open Font License) from @fontsource/nunito 5.1.0.
