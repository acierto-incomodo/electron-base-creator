#!/usr/bin/env node

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const command = args[0];
const type = args[1];

if (command !== "init") {
  console.log("Uso: storm-electron init <electron-online | electron-local>");
  process.exit(1);
}

console.log("⚡ Creando proyecto Electron PRO...");

// 📦 Init npm
execSync("npm init -y", { stdio: "inherit" });

// 📦 Instalar dependencias
execSync("npm install electron electron-builder --save-dev", { stdio: "inherit" });
execSync("npm install electron-updater", { stdio: "inherit" });

// 📁 Carpetas
["assets", "renderer"].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
});

// 📄 PACKAGE.JSON personalizado
const pkg = {
  name: "electron-app",
  version: "1.0.0",
  main: "main.js",
  scripts: {
    start: "electron .",
    build: "electron-builder",
    dist: "electron-builder --publish never"
  },
  devDependencies: {
    electron: "^latest",
    "electron-builder": "^latest"
  },
  dependencies: {
    "electron-updater": "^latest"
  },
  build: {
    appId: "com.storm.app",
    productName: "StormElectronApp",
    directories: {
      output: "dist"
    },
    files: ["**/*"]
  }
};

fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2));

// 📄 PRELOAD.JS
const preload = `
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('api', {
  version: process.versions.electron
});
`;

fs.writeFileSync("preload.js", preload);

// 📄 RENDERER.JS
const rendererJS = `
console.log("Renderer cargado 🚀");

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM listo");
});
`;

fs.writeFileSync("renderer/renderer.js", rendererJS);

// 📄 MAIN.JS según tipo
let mainContent = "";

if (type === "electron-online") {
  mainContent = `
const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadURL('https://tu-web.com');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
} else if (type === "electron-local") {
  mainContent = `
const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer/index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;

  // 📄 HTML base
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Electron App</title>
</head>
<body>
  <h1>🚀 Hola Electron</h1>
  <p>Tu app está funcionando correctamente.</p>

  <script src="renderer.js"></script>
</body>
</html>
`;

  fs.writeFileSync("renderer/index.html", html);
} else {
  console.log("❌ Tipo inválido: electron-online o electron-local");
  process.exit(1);
}

fs.writeFileSync("main.js", mainContent);

console.log("✅ Proyecto creado PERFECTO");