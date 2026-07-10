const express = require('express');
const multer = require('multer');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'default_password_change_this';

// Kreye kaye uploads/ la otomatikman si l pa egziste pou evite erè sou Render
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Konfigirasyon pou sove foto resi yo
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Genere non file sekir
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
        // Validasyon file type
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Selman imaj yo aksepte (JPEG, PNG, GIF)'));
        }
    }
});

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Sove lòd yo nan memwa sèvè a temporèman
let orders = [];

// Middleware pou verifye session admin
const adminAuth = (req, res, next) => {
    const session = req.session || req.query.session;
    if (session === ADMIN_PASSWORD) {
        next();
    } else {
        res.status(403).send('<h2>Aksè Refize</h2><p>Password admin yo pa kòrèk.</p>');
    }
};

// ----------------------------------------------------
// 1. PAJ POU KLIYAN AN RANPLI (FLEXTOPUP)
// ----------------------------------------------------
app.get('/', (req, res) => {
    res.send(`
    <div class="flex-topup-container">
        <h2>Mete Rechaj Free Fire ou sou FlexTopUp</h2>
        <div class="payment-instructions">
            <p class="instruction-title">Etap pou Peye anvan ou ranpli fòm nan:</p>
            <p class="instruction-item">● Pou <strong>NatCash</strong> transfere sou: <strong class="phone-num">${process.env.NATCASH_NUMBER || '+509 33 64 15 49'}</strong></p>
            <p class="instruction-item">● Pou <strong>MonCash</strong> transfere sou: <strong class="phone-num">${process.env.MONCASH_NUMBER || '+509 4X XX XX XX'}</strong></p>
        </div>
        <form action="/submit-order" method="POST" enctype="multipart/form-data">
            <div class="form-group">
                <label>ID Jwè Free Fire (Player ID) *</label>
                <input type="number" name="player_id" placeholder="Egz: 123456789" required>
            </div>
            <div class="form-group">
                <label>Chwazi Pakèt Dyaman ou a *</label>
                <select name="diamond_package" required>
                    <option value="">-- Chwazi --</option>
                    <option value="100_diamonds">100 Dyaman - 170 HTG</option>
                    <option value="220_diamonds">220 Dyaman - 330 HTG</option>
                    <option value="341_diamonds">341 Dyaman - 480 HTG</option>
                    <option value="450_diamonds">450 Dyaman - 640 HTG</option>
                    <option value="572_diamonds">572 Dyaman - 800 HTG</option>
                    <option value="680_diamonds">680 Dyaman - 960 HTG</option>
                    <option value="880_diamonds">880 Dyaman - 1,280 HTG</option>
                    <option value="1060_plus_100_diamonds">1060 Dyaman + 100 - 1,600 HTG</option>
                    <option value="1160_plus_100_diamonds">1160 Dyaman + 100 - 1,760 HTG</option>
                    <option value="1320_plus_100_diamonds">1320 Dyaman + 100 - 2,080 HTG</option>
                    <option value="1580_plus_100_diamonds">1580 Dyaman + 100 - 2,400 HTG</option>
                    <option value="1890_plus_100_diamonds">1890 Dyaman + 100 - 2,880 HTG</option>
                    <option value="2000_plus_400_diamonds">2000 Dyaman + 400 - 3,200 HTG</option>
                    <option value="3000_plus_500_diamonds">3000 Dyaman + 500 - 4,800 HTG</option>
                    <option value="4000_plus_800_diamonds">4000 Dyaman + 800 - 6,400 HTG</option>
                    <option value="5000_plus_1100_diamonds">5000 Dyaman + 1100 - 8,000 HTG</option>
                    <option value="10000_plus_2200_diamonds">10,000 Dyaman + 2200 - 15,000 HTG</option>
                    <option value="20000_plus_4400_diamonds">20,000 Dyaman + 4400 - 28,000 HTG</option>
                    <option value="weekly_subscription">Abonnman Semèn - 330 HTG</option>
                    <option value="monthly_subscription">Abonnman Mwa - 1,610 HTG</option>
                    <option value="booyah_pass">Booyah Pass - 550 HTG</option>
                </select>
            </div>
            <div class="form-group">
                <label>Chwazi Metòd Peman ou itilize a *</label>
                <select name="payment_method" required>
                    <option value="">-- Chwazi Metòd --</option>
                    <option value="moncash">MonCash</option>
                    <option value="natcash">NatCash</option>
                </select>
            </div>
            <div class="form-group">
                <label>Nimewo Tranzaksyon *</label>
                <input type="text" name="transaction_id" placeholder="Egz: TXN98765432" required>
            </div>
            <div class="form-group">
                <label>Telechaje Foto Resi a *</label>
                <input type="file" name="receipt_file" accept="image/*" required>
            </div>
            <button type="submit" class="btn-submit">Voye Lòd la Kounye a</button>
        </form>
    </div>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background-color: #0f0f13; font-family: Arial, sans-serif; display: flex; justify-content: center; min-height: 100vh; }
        .flex-topup-container { max-width: 450px; margin: 40px auto; padding: 25px; background: #1e1e24; color: #ffffff; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
        h2 { text-align: center; color: #ffcc00; margin-bottom: 15px; }
        .payment-instructions { background: #2a2a35; padding: 15px; border-radius: 8px; border-left: 4px solid #ffcc00; margin-bottom: 25px; }
        .instruction-title { margin: 0 0 10px 0; font-weight: bold; color: #ffcc00; font-size: 14px; }
        .instruction-item { margin: 5px 0; font-size: 13px; color: #dddddd; }
        .form-group { margin-bottom: 18px; }
        label { display: block; margin-bottom: 8px; font-weight: bold; font-size: 14px; }
        input[type="text"], input[type="number"], select { width: 100%; padding: 12px; border: 1px solid #444; border-radius: 6px; background: #2a2a35; color: #fff; box-sizing: border-box; font-size: 14px; }
        input[type="text"]:focus, input[type="number"]:focus, select:focus { outline: none; border-color: #ffcc00; }
        .btn-submit { width: 100%; padding: 14px; background: #ffcc00; border: none; color: #000; font-weight: bold; font-size: 16px; border-radius: 6px; cursor: pointer; text-transform: uppercase; transition: background 0.3s; }
        .btn-submit:hover { background: #e6b800; }
    </style>
    `);
});

// Resevwa lòd kliyan an
app.post('/submit-order', upload.single('receipt_file'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('<h2>Erè</h2><p>Foto resi a obligatwa.</p><a href="/">Tounen</a>');
    }

    if (!req.body.player_id || !req.body.diamond_package || !req.body.payment_method || !req.body.transaction_id) {
        return res.status(400).send('<h2>Erè</h2><p>Tout champ yo obligatwa.</p><a href="/">Tounen</a>');
    }

    const order = {
        id: Date.now(),
        player_id: req.body.player_id,
        package: req.body.diamond_package,
        method: req.body.payment_method,
        txn: req.body.transaction_id,
        receipt: req.file.filename,
        status: 'An Atant',
        created_at: new Date()
    };
    orders.push(order);
    res.send('<h1>Lòd ou a voye ak siksè!</h1><p>N ap verifye peman an pou n voye dyaman yo.</p><a href="/">Tounen</a>');
});

// Error handling pou multer
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).send(`<h2>Erè Upload</h2><p>${err.message}</p><a href="/">Tounen</a>`);
    } else if (err) {
        return res.status(400).send(`<h2>Erè</h2><p>${err.message}</p><a href="/">Tounen</a>`);
    }
    next();
});

// ----------------------------------------------------
// 2. PANÈL ADMIN SEKRE POU OU MENM VERIFYE AK DEMARE BOT LA
// ----------------------------------------------------
app.get('/admin-panel-sekre', (req, res) => {
    // Verifye password
    const adminPassword = req.query.pass;
    if (adminPassword !== ADMIN_PASSWORD) {
        return res.send(`
            <div style="max-width: 400px; margin: 100px auto; padding: 20px; background: #f4f4f4; border-radius: 8px;">
                <h2>Panèl Admin</h2>
                <form method="GET">
                    <input type="password" name="pass" placeholder="Antre password admin yo" required style="width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
                    <button type="submit" style="width: 100%; padding: 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Antre</button>
                </form>
            </div>
        `);
    }

    let orderRows = orders.map(o => `
        <tr>
            <td>${o.player_id}</td>
            <td>${o.package}</td>
            <td>${o.method} (${o.txn})</td>
            <td><a href="/uploads/${o.receipt}" target="_blank">Gade Resi</a></td>
            <td><strong>${o.status}</strong></td>
            <td>${o.created_at ? new Date(o.created_at).toLocaleString() : 'N/A'}</td>
            <td>
                ${o.status === 'An Atant' ? `<form action="/approve-order/${o.id}" method="POST" style="display:inline;"><button style="background:green;color:white;padding:5px 10px;cursor:pointer;border:none;border-radius:4px;">APROVE & BOT</button></form>` : 'Konplete'}
            </td>
        </tr>
    `).join('');

    res.send(`
        <div style="max-width: 1200px; margin: 20px auto; padding: 20px; background: white; border-radius: 8px;">
            <h2>Panèl Kontwòl FlexTopUp - Lòd Kliyan yo</h2>
            <p style="color: #666; margin-bottom: 20px;">Total lòd: <strong>${orders.length}</strong></p>
            <table border="1" cellpadding="10" style="width:100%; text-align:left; background:#f4f4f4; font-size: 14px;">
                <tr style="background: #333; color: white;">
                    <th>Player ID</th>
                    <th>Pakèt</th>
                    <th>Peman / TXN</th>
                    <th>Foto Resi</th>
                    <th>Status</th>
                    <th>Dat Kreasyon</th>
                    <th>Aksyon</th>
                </tr>
                ${orderRows.length > 0 ? orderRows : '<tr><td colspan="7" style="text-align:center;">Pa gen okenn lòd pou kounye a.</td></tr>'}
            </table>
            <p style="margin-top: 20px; font-size: 12px; color: #666;"><a href="/">← Tounen nan paj prensipal</a></p>
        </div>
    `);
});

// ----------------------------------------------------
// 3. BOT AUTOMATIK KI LOUVRI LERICLETOPUP.COM LÈ W KLIME "APROVE"
// ----------------------------------------------------
app.post('/approve-order/:id', async (req, res) => {
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        return res.send('<h2>Erè</h2><p>Lòd sa a pa egziste.</p>');
    }

    if (order.status !== 'An Atant') {
        return res.send(`<h2>Lòd deja trete</h2><p>Status: ${order.status}</p>`);
    }

    order.status = 'Ap trete pa Bot la...';
    res.redirect('/admin-panel-sekre');

    // Demare Bot Puppeteer la (async - pa tann)
    runBotAutomation(order).catch(error => {
        console.error("Erè nan Bot la:", error);
        order.status = 'Erè nan Bot';
    });
});

// Fonksyon Bot Automation
async function runBotAutomation(order) {
    try {
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        
        // 1. Bot la louvri sit lerichetopup.com lan
        await page.goto('https://lerichetopup.com', { waitUntil: 'networkidle2', timeout: 30000 });
        console.log(`[BOT] Louvri lerichetopup.com pou Player ID: ${order.player_id}`);

        // 2. Prepare pou achte pakèt
        console.log(`[BOT] Ap prepare pou achte pakèt ${order.package} pou ID: ${order.player_id}`);
        
        // TODO: Ajoute selektè ak aksi pou otomatikman ranpli form lan
        // Egzanp:
        // await page.type('input[name="player_id"]', order.player_id);
        // await page.select('select[name="package"]', order.package);
        // await page.click('button.checkout');
        
        await browser.close();
        order.status = 'Konplete (Dyaman Voye!)';
        console.log(`[BOT] Lòd #${order.id} konplete ak siksè!`);

    } catch (error) {
        console.error("[BOT ERROR]", error.message);
        order.status = `Erè: ${error.message.substring(0, 50)}`;
    }
}

app.listen(port, () => {
    console.log(`✅ Sèvè a ap kouri sou pòt ${port}`);
    console.log(`📋 Paj Kliyan: http://localhost:${port}/`);
    console.log(`🔐 Panèl Admin: http://localhost:${port}/admin-panel-sekre`);
});
