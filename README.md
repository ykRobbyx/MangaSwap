# MangaSwap Pitești (`mangaswap.app`)

Platformă web pentru închirierea de volume manga în **Pitești, Argeș** cu **5 lei / săptămână**, construită cu **Next.js (App Router + TypeScript + Tailwind CSS)**, **Supabase (Postgres + Auth)** și **Stripe (RON)**.

## Funcționalități implementate

- **Catalog pentru cele 3 volume inițiale** (`5 lei / săptămână`), cu status live (`Disponibil` / `Închiriat`) și **Listă de așteptare** („Anunță-mă când revine”).
- **Alegere inteligentă la checkout (GDPR-safe — fără stocare de poze CI):**
  - **Membru Verificat Local (0 lei garanție):** card salvat securizat în Stripe (`SetupIntent` / `setup_future_usage: 'off_session'`) + verificare vizuală a CI la predarea în Pitești.
  - **Opțiune Guest (50 lei garanție rambursabilă):** garanția este încasată în Stripe și rambursată automat la retur din panoul `/admin`.
- **Predare & livrare în Pitești:** puncte fixe de întâlnire (Centru, Vivo!, Trivale, Argeș Mall) sau livrare locală (`+10 lei`).
- **Sondaj comunitar („Votează următoarea manga”)** conectat cu traficul din `@mangaswap.ro` pe TikTok.
- **Secțiune Abonamente (În curând)** pregătită pentru momentul în care stocul depășește 15 volume (`Reader 15 lei/lună` & `Otaku 25 lei/lună`).
- **Panou `/admin`:** confirmare vizuală CI, confirmare predare (start cronometru 7 zile), confirmare retur cu refund automat pe garanția de 50 lei și taxare daune off-session pentru cazuri extreme.

---

## Pornire rapidă pe Mac (Apple Silicon)

### 1. Instalează Node.js (dacă nu este instalat)
Descarcă **Node.js LTS (macOS Installer .pkg)** de pe https://nodejs.org sau prin Terminal:
```bash
# Dacă ai Homebrew:
brew install node
```

### 2. Instalează dependențele și pornește local
```bash
npm install
cp .env.example .env.local
npm run dev
```
Site-ul pornește pe `http://localhost:3000` (inclusiv în **Mod Preview** chiar înainte să pui cheile Supabase/Stripe).

---

## Configurare Supabase & Stripe

### A. Supabase (Free Tier)
1. Creează un proiect nou pe https://supabase.com.
2. Deschide **SQL Editor** și rulează tot conținutul din [`supabase/schema.sql`](supabase/schema.sql).
3. Editează cele 3 volume în `Table Editor -> mangas` (titluri, poze de copertă `cover_url`, valori de înlocuire).
4. Din **Project Settings -> API**, copiază în `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. După ce îți creezi propriul cont pe `/login`, fă-te admin rulând în SQL Editor:
   ```sql
   update public.profiles set is_admin = true where email = 'emailul-tau@exemplu.ro';
   ```

### B. Stripe (Test Mode -> Live Mode)
1. Creează cont pe https://stripe.com și pornește în **Test Mode**.
2. Copiază cheile `pk_test_...` și `sk_test_...` în `.env.local`.
3. Pentru testarea webhook-urilor local cu Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copiază secretul `whsec_...` afișat în `STRIPE_WEBHOOK_SECRET`.
4. În producție pe Vercel, adaugă webhook în Stripe Dashboard către:
   `https://mangaswap.app/api/webhooks/stripe` pentru evenimentul `checkout.session.completed`.

### C. Domeniul `mangaswap.app` pe Vercel (GitHub Student Pack)
1. Încarcă proiectul într-un repo GitHub (privat sau public).
2. Conectează repo-ul în **Vercel** și adaugă variabilele de mediu din `.env.example` (`NEXT_PUBLIC_SITE_URL=https://mangaswap.app`).
3. În Vercel **Settings -> Domains**, adaugă `mangaswap.app` și copiază înregistrările DNS (`A` / `CNAME`) la registrarul domeniului. Vercel activează automat HTTPS (obligatoriu pentru `.app`).
