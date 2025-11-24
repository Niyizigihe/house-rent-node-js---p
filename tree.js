const fs = require("fs");
const path = require("path");

// folders to ignore
const IGNORE_DIRS = [
  "node_modules",
  ".git",
  ".idea",
  ".vscode",
  "dist",
  "build",
  "logs",
  "uploads"
];

// files to ignore
const IGNORE_FILES = [
  "package-lock.json",
  ".env",
  ".gitignore"
];

// allowed file extensions
const ALLOWED_EXT = [".js", ".ts", ".json"];

function isValidFile(file) {
  const ext = path.extname(file);
  if (IGNORE_FILES.includes(file)) return false;
  if (ext === "" && !file.endsWith(".env.example")) return false;
  return ALLOWED_EXT.includes(ext) || file.endsWith(".env.example");
}

function tree(dir, prefix = "") {
  let items = fs.readdirSync(dir).filter(item => {
    const full = path.join(dir, item);
    const isDir = fs.statSync(full).isDirectory();

    if (isDir && IGNORE_DIRS.includes(item)) return false;
    if (!isDir && !isValidFile(item)) return false;

    return true;
  });

  items.forEach((item, index) => {
    const fullPath = path.join(dir, item);
    const isDir = fs.statSync(fullPath).isDirectory();
    const isLast = index === items.length - 1;
    const connector = isLast ? "└── " : "├── ";

    console.log(prefix + connector + item);

    if (isDir) {
      const extension = isLast ? "    " : "│   ";
      tree(fullPath, prefix + extension);
    }
  });
}

tree(".");
