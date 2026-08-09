# Setup and Validation Script for Tesa Monorepo
Write-Host "====== Inicializando Entorno Tesa Monorepo ======" -ForegroundColor Cyan

# 1. Validar Node.js
try {
    $nodeVersion = node -v
    Write-Host "✓ Node.js detectado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Error "Error: Node.js no está instalado. Por favor, instalá Node.js v18+."
    exit 1
}

# 2. Validar pnpm
try {
    $pnpmVersion = pnpm -v
    Write-Host "✓ pnpm detectado: $pnpmVersion" -ForegroundColor Green
} catch {
    Write-Error "Error: pnpm no está instalado. Por favor, instalá pnpm."
    exit 1
}

# 3. Instalar Dependencias si no existen
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias con pnpm..." -ForegroundColor Yellow
    pnpm install
} else {
    Write-Host "✓ Carpeta node_modules ya existente." -ForegroundColor Green
}

# 4. Validar compilación
Write-Host "Ejecutando pnpm build para verificar compilación..." -ForegroundColor Yellow
pnpm build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ ¡Entorno inicializado correctamente y listo para desarrollar!" -ForegroundColor Green
} else {
    Write-Error "Error: La compilación falló. Revisá los logs de error arriba."
    exit 1
}
