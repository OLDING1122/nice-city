import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import { initialCases, initialGrievances, initialMembers, initialAnnouncements, initialViolations } from './src/utils/initialData';

const app = express();
const PORT = 3000;

// Enable CORS and JSON body parsing with large payload limits
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Ensure upload directories exist
const uploadDirs = ['uploads/images', 'uploads/videos', 'uploads/docs', 'uploads/notes'];
uploadDirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// Configure Multer storage and limits
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    let folder = 'docs';
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'].includes(ext) || file.mimetype.startsWith('image/')) {
      folder = 'images';
    } else if (['.mp4', '.mov', '.avi', '.mkv', '.webm', '.wmv', '.flv', '.m4v', '.3gp', '.quicktime'].includes(ext) || file.mimetype.startsWith('video/')) {
      folder = 'videos';
    } else if (['.pdf', '.doc', '.docx', '.txt', '.zip', '.rar', '.7z'].includes(ext)) {
      folder = 'docs';
    }
    const destPath = path.join(process.cwd(), 'uploads', folder);
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true });
    }
    cb(null, destPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    const cleanExt = ext.replace(/[^a-zA-Z0-9\.]/g, '');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${cleanExt || '.bin'}`;
    cb(null, unique);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit for video/document files
});

// Serve static uploaded files with cross-origin headers so media streams seamlessly
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads'), {
  setHeaders: (res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  }
}));

// Data persistence
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface StoreData {
  cases: any[];
  grievances: any[];
  members: any[];
  announcements: any[];
  violations: any[];
  auditLogs: any[];
}

const readStore = (): StoreData => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initialStore: StoreData = {
        cases: initialCases,
        grievances: initialGrievances,
        members: initialMembers,
        announcements: initialAnnouncements,
        violations: initialViolations,
        auditLogs: []
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialStore, null, 2));
      return initialStore;
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const storeObj = JSON.parse(data);
    if (!storeObj.violations) {
      storeObj.violations = initialViolations;
    }
    return storeObj;
  } catch (error) {
    console.error('Error reading store file:', error);
    return {
      cases: initialCases,
      grievances: initialGrievances,
      members: initialMembers,
      announcements: initialAnnouncements,
      violations: initialViolations,
      auditLogs: []
    };
  }
};

const writeStore = (data: StoreData) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing store file:', error);
  }
};

// --- API ROUTES ---

// Upload endpoint with robust error handling
app.post('/api/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ error: err.message || 'حدث خطأ أثناء رفع الملف' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'لم يتم تحديد أي ملف للرفع' });
    }
    const folder = req.file.destination.split(path.sep).pop() || 'docs';
    const relPath = `/uploads/${folder}/${req.file.filename}`;
    return res.json({
      url: relPath,
      filename: req.file.filename,
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      uploadedAt: new Date().toISOString()
    });
  });
});

// Cases
app.get('/api/cases', (req, res) => {
  const store = readStore();
  res.json(store.cases || []);
});

app.post('/api/cases', (req, res) => {
  const store = readStore();
  const newCase = {
    ...req.body,
    id: req.body.id || `MC-${new Date().getFullYear()}-${String(store.cases.length + 1).padStart(4, '0')}`
  };
  store.cases.unshift(newCase);
  writeStore(store);
  res.json(newCase);
});

app.put('/api/cases/:id', (req, res) => {
  const store = readStore();
  const idx = store.cases.findIndex(c => c.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'القضية غير موجودة' });
  }
  store.cases[idx] = { ...store.cases[idx], ...req.body };
  writeStore(store);
  res.json(store.cases[idx]);
});

app.delete('/api/cases/:id', (req, res) => {
  const store = readStore();
  store.cases = store.cases.filter(c => c.id !== req.params.id);
  writeStore(store);
  res.json({ success: true });
});

// Grievances
app.get('/api/grievances', (req, res) => {
  const store = readStore();
  res.json(store.grievances || []);
});

app.post('/api/grievances', (req, res) => {
  const store = readStore();
  const newG = {
    ...req.body,
    id: req.body.id || `GR-${new Date().getFullYear()}-${String(store.grievances.length + 1).padStart(4, '0')}`
  };
  store.grievances.unshift(newG);
  writeStore(store);
  res.json(newG);
});

app.put('/api/grievances/:id', (req, res) => {
  const store = readStore();
  const idx = store.grievances.findIndex(g => g.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'التظلم غير موجود' });
  }
  store.grievances[idx] = { ...store.grievances[idx], ...req.body };
  writeStore(store);
  res.json(store.grievances[idx]);
});

// Members
app.get('/api/members', (req, res) => {
  const store = readStore();
  res.json(store.members || []);
});

app.post('/api/members', (req, res) => {
  const store = readStore();
  const newM = {
    ...req.body,
    id: req.body.id || `m-${Date.now()}`
  };
  const idx = store.members.findIndex(m => m.id === newM.id);
  if (idx !== -1) {
    store.members[idx] = newM;
  } else {
    store.members.push(newM);
  }
  writeStore(store);
  res.json(newM);
});

app.delete('/api/members/:id', (req, res) => {
  const store = readStore();
  store.members = store.members.filter(m => m.id !== req.params.id);
  writeStore(store);
  res.json({ success: true });
});

// Announcements
app.get('/api/announcements', (req, res) => {
  const store = readStore();
  res.json(store.announcements || []);
});

app.post('/api/announcements', (req, res) => {
  const store = readStore();
  const newAnn = {
    ...req.body,
    id: req.body.id || `ann-${Date.now()}`
  };
  store.announcements.unshift(newAnn);
  writeStore(store);
  res.json(newAnn);
});

app.delete('/api/announcements/:id', (req, res) => {
  const store = readStore();
  store.announcements = store.announcements.filter(a => a.id !== req.params.id);
  writeStore(store);
  res.json({ success: true });
});

// Violations (Regulations)
app.get('/api/violations', (req, res) => {
  const store = readStore();
  res.json(store.violations || []);
});

app.post('/api/violations', (req, res) => {
  const store = readStore();
  const newV = {
    ...req.body,
    id: req.body.id || `v-${Date.now()}`
  };
  const idx = store.violations.findIndex(v => v.id === newV.id);
  if (idx !== -1) {
    store.violations[idx] = newV;
  } else {
    store.violations.unshift(newV);
  }
  writeStore(store);
  res.json(newV);
});

app.delete('/api/violations/:id', (req, res) => {
  const store = readStore();
  store.violations = store.violations.filter(v => v.id !== req.params.id);
  writeStore(store);
  res.json({ success: true });
});

// Audit Logs
app.get('/api/audit', (req, res) => {
  const store = readStore();
  res.json(store.auditLogs || []);
});

app.post('/api/audit', (req, res) => {
  const store = readStore();
  const newLog = {
    ...req.body,
    id: req.body.id || `log-${Date.now()}`
  };
  store.auditLogs.unshift(newLog);
  writeStore(store);
  res.json(newLog);
});

app.delete('/api/audit', (req, res) => {
  const store = readStore();
  store.auditLogs = [];
  writeStore(store);
  res.json({ success: true });
});

// Full store endpoint for atomic syncing
app.get('/api/store', (req, res) => {
  const store = readStore();
  res.json(store);
});

app.post('/api/store', (req, res) => {
  const current = readStore();
  const updated: StoreData = {
    cases: req.body.cases || current.cases,
    grievances: req.body.grievances || current.grievances,
    members: req.body.members || current.members,
    announcements: req.body.announcements || current.announcements,
    violations: req.body.violations || current.violations,
    auditLogs: req.body.auditLogs || current.auditLogs
  };
  writeStore(updated);
  res.json({ success: true, updated: new Date().toISOString() });
});

// Express Error Handler Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err) {
    console.error('Express Error Handler:', err);
    return res.status(400).json({ error: err.message || 'حدث خطأ في النظام' });
  }
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Integrate Vite Dev Server Middleware or serve static built client
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
