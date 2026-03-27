#!/usr/bin/env node

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);

// Ejemplo: storm-electron init electron-online
const command = args[0];
const type = args[1];

if (command !== "init") {
  console.log("Uso: storm-electron init <electron-online | electron-local>");
  process.exit(1);
}

console.log("⚡ Creando proyecto Electron...");

// 📦 instalar dependencias
execSync("npm init -y", { stdio: "inherit" });
execSync("npm install electron electron-builder --save-dev", { stdio: "inherit" });
execSync("npm install electron-updater", { stdio: "inherit" });

// 📁 crear carpetas
["assets", "renderer"].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
});

// 📄 crear index.js según tipo
let content = "";

if (type === "electron-online") {
  content = `
const { app, BrowserWindow } = require('electron');

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600
  });

  win.loadURL('https://tu-web.com');
}

app.whenReady().then(createWindow);
`;
} else if (type === "electron-local") {
  content = `
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600
  });

  win.loadFile(path.join(__dirname, 'renderer/index.html'));
}

app.whenReady().then(createWindow);
`;
} else {
  console.log("Tipo inválido: electron-online o electron-local");
  process.exit(1);
}

fs.writeFileSync("index.js", content);

// 📄 crear HTML base si es local
if (type === "electron-local") {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Mi app</title>
</head>chmod +x cli.js
<body>
  <h1>Hola Electron 🚀</h1>
</body>
</html>
`;
  fs.writeFileSync("renderer/index.html", html);
}

console.log("✅ Proyecto creado correctamente");