# FlexTopUp Bot - Bot Otomasyon Free Fire

Bot otomasyon pou FastTopUp ak LericheTopUp - Sistèm jeneral pou jere lòd rechaj dyaman Free Fire.

## 🚀 Fiks Nouvo

- ✅ **Validasyon Sigirité Amelyore** - File upload validation, size limits
- ✅ **Authentication Admin** - Password protection pou panèl admin
- ✅ **Konfigirasyon Environment** - `.env` file pou secrets
- ✅ **Gestion Erè Amelyore** - Better error handling ak validasyon
- ✅ **Datime Tracking** - Suiv dat/lè kreasyon lòd
- ✅ **Struktur Code Klè** - Modular functions, comments en Kreyòl

## 📋 Rekwit

- Node.js 14+
- npm or yarn

## 🔧 Enstolasyon

```bash
# Clone repo la
git clone <repo-url>
cd Flextopup---bot

# Enstole dependencies
npm install

# Kreye .env file
cp .env.example .env

# Edite .env ak changmen valè yo
nano .env
```

## 🏃 Kòman Kore

```bash
# Production
npm start

# Development (avec nodemon)
npm run dev
```

Sèvè a ap kouri sou `http://localhost:3000`

## 📖 Itilizasyon

### Kliyan (Paj Kliyan)
1. Ale sou `http://localhost:3000/`
2. Ranpli fòm la:
   - ID Jwè Free Fire
   - Chwazi pakèt dyaman
   - Metòd peman (MonCash/NatCash)
   - Nimewo tranzaksyon
   - Telechaje foto resi peman an
3. Klike "Voye Lòd la"

### Admin Panel
1. Ale sou `http://localhost:3000/admin-panel-sekre`
2. Antre password admin (soti nan `.env`)
3. Gade lòd kliyan yo ak foto resi yo
4. Klike "APROVE & BOT" pou lance automation

## 🔐 Sigirité

⚠️ **ENPÒTAN**: Chanje `ADMIN_PASSWORD` nan `.env` file!

```env
ADMIN_PASSWORD=yon_password_trè_sekir_sèl_ou_konnen
```

## 📁 Estrikti Dosye

```
Flextopup---bot/
├── server.js              # Main server file
├── package.json           # Dependencies
├── .env                   # Environment variables (git ignored)
├── .env.example           # Example env file
├── .gitignore             # Git ignore rules
├── uploads/               # Dossye pou foto resi yo
└── README.md              # This file
```

## 🤖 Bot Automation

Bot la otomatikman:
1. Louvri lerichetopup.com
2. Ranpli form ak detay lòd
3. Soumèt achte dyaman
4. Fèmen browser ak mete status "Konplete"

**TODO**: Implementi selektè CSS/XPath pou champ form yo

## 📊 Dòn Lòd

Chak lòd sove:
- `id` - Unique ID (timestamp)
- `player_id` - ID Jwè Free Fire
- `package` - Pakèt dyaman
- `method` - MonCash oubyen NatCash
- `txn` - Nimewo tranzaksyon
- `receipt` - Fichye foto resi
- `status` - Status lòd (An Atant, Ap trete, Konplete, Erè)
- `created_at` - Dat kreasyon

## 🚨 Depannage

### "Aksè Refize" sou Admin Panel
→ Chek password `ADMIN_PASSWORD` nan `.env`

### "Selman imaj yo aksepte"
→ Telechaje sèlman JPEG, PNG, oubyen GIF

### Puppeteer erè
→ Asire `--no-sandbox` ak `--disable-setuid-sandbox` flags

## 📝 Nòt

- Lòd yo sove en mémwa - si sèvè a restart, lòd yo pèdi. Konsidere database pou production.
- Foto resi yo sove nan `uploads/` dosye
- Admin panel pa gen persistant storage - use database pou production

## 📞 Sipò

Pou pwoblèm, kontakte admin.

---

**Made with ❤️ pou FastTopUp Community**
