# YCDC: Production Deployment (Hostinger)

The website and API run together at **https://ycdc.in** on Hostinger, deployed from the `main` branch of this repo by hPanel Git. The repo root is the document root (`public_html`). The root `.htaccess`:

- sends `/api`, `/up` and `/uploads/leads` to Laravel (`backend/public`), and serves `/uploads` media from there
- serves everything else from `frontend/dist`, which is committed because Hostinger does not build it
- redirects `www` and the old WordPress URLs, and blocks source code, `.git` and `.env`

**Requirements:** PHP 8.2 or newer (web and SSH) with `bcmath, ctype, curl, fileinfo, gd, intl, mbstring, openssl, pdo_mysql, tokenizer, xml, zip`; MySQL/MariaDB; Composer 2; SSH access.

## 1. First launch (replaces WordPress)

1. **Back up WordPress.** hPanel → ycdc.in → Files → Backups: download the files *and* the database. Check that both downloads open.
2. **Create a new database** in hPanel → Databases. Leave the WordPress database alone. Note the name, user and password.
3. **Merge the release into `main` and push it.**
4. **Set the WordPress files aside** (outside the public folder) over SSH. The site is offline from here until step 6 is done:
   ```bash
   cd ~/domains/ycdc.in
   mv public_html wordpress-old && mkdir public_html
   ```
5. **Connect Git:** hPanel → ycdc.in → Advanced → GIT. Repository `https://github.com/chromolog-technologies/ycdc.git`, branch `main`, install path **empty** (this means `public_html`). Click Create, then Deploy. For a private repo use `git@github.com:chromolog-technologies/ycdc.git` and add hPanel's SSH key under GitHub → repo → Settings → Deploy keys.
6. **Set up the backend** over SSH:
   ```bash
   cd ~/domains/ycdc.in/public_html/backend
   php -v                                      # must be 8.2 or newer
   composer install --no-dev --optimize-autoloader   # use composer2 if this is Composer 1
   cp .env.production.example .env
   nano .env                                   # DB_*, MAIL_*, LEAD_EMAIL_*, SEED_ADMIN_PASSWORD
   php artisan key:generate --force
   php artisan migrate --force
   php artisan db:seed --force                 # first launch only
   php artisan config:cache && php artisan route:cache && php artisan view:cache
   ```
7. **Clear the cache:** hPanel → Dashboard → Clear cache.
8. **Run the checks in section 4**, change every seeded staff password, then remove `SEED_ADMIN_PASSWORD` from `.env` and run `php artisan config:cache`.
9. **Auto-deploy:** copy the webhook URL from hPanel → GIT → Auto Deployment into GitHub → repo → Settings → Webhooks (`application/json`, push events).
10. **Cron:** hPanel → Advanced → Cron Jobs, every minute: `php ~/domains/ycdc.in/public_html/backend/artisan schedule:run`

### Roll back to WordPress
```bash
cd ~/domains/ycdc.in
mv public_html new-site && mv wordpress-old public_html
```
Then clear the cache. The WordPress database was never changed, so the old site comes straight back.

## 2. Updating

Frontend changes must be built and committed before pushing:
```bash
cd frontend && npm run build
```
After a push that changes the backend, run over SSH:
```bash
cd ~/domains/ycdc.in/public_html/backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache && php artisan route:cache && php artisan view:cache
```

## 3. Backups and logs

These exist only on the server, not in Git: the database, `backend/.env`, `backend/public/uploads/` and `backend/storage/app/private/` (patient attachments). Never delete and re-clone `public_html` without copying them first. Keep a daily off-site backup, encrypted, because leads contain patient health data.

Errors are logged in `backend/storage/logs/laravel-YYYY-MM-DD.log`. Point an uptime monitor at `https://ycdc.in/up`.

## 4. Launch checks

- [ ] `https://ycdc.in/up` and `https://ycdc.in/api/services` return 200
- [ ] Every menu page opens and still works after a refresh
- [ ] `https://www.ycdc.in` and `https://ycdc.in/skin-treatments/hair-transplant/` redirect
- [ ] `https://ycdc.in/admin` login works for each staff account
- [ ] Contact, appointment, consultation (with photo) and careers (with CV) forms create leads in the right branch, and the emails arrive
- [ ] Editing a treatment with an image in the admin shows on the public page
- [ ] `https://ycdc.in/backend/.env` and `https://ycdc.in/.git/config` return 403
- [ ] `https://ycdc.in/sitemap.xml` submitted in Google Search Console
- [ ] Clinic confirms phone/WhatsApp numbers, NMC compliance of before/after content, and the privacy policy
