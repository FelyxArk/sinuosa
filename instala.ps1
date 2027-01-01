# Instala a Sinuosa neste usuário do Windows: a janela (extensão CEP) e o motor (plugin UXP).
#   .\instala.ps1                               instala ou atualiza; funciona em todos os projetos
#   .\instala.ps1 -Projeto "Meu teste.prproj"   só mexe nesse projeto
#   .\instala.ps1 -Remover                      tira a janela e o motor (as suas curvas salvas ficam)
#
# O que muda no computador:
#   1. O instalador de plug-ins da Adobe, que vem com o Creative Cloud, põe o "Sinuosa motor" no Premiere.
#   2. A janela é copiada para %APPDATA%\Adobe\CEP\extensions\com.felix.sinuosa.
#   3. A Sinuosa não tem assinatura da Adobe. Para o Premiere aceitar, PlayerDebugMode passa a valer 1 em
#      HKEY_CURRENT_USER\Software\Adobe\CSXS.11 a CSXS.14. Isso vale para todas as extensões CEP deste usuário,
#      e -Remover não desliga, porque outras extensões podem depender dele.
param([string]$Projeto = '*', [switch]$Remover)
$ErrorActionPreference = 'Stop'
$ID = 'com.felix.sinuosa'; $MOTOR = 'Sinuosa motor'
$destino = Join-Path $env:APPDATA "Adobe\CEP\extensions\$ID"
$lista = Join-Path $env:APPDATA 'Adobe\UXP\PluginsInfo\v1\premierepro.json'
$comuns = if ($env:CommonProgramW6432) { $env:CommonProgramW6432 } else { $env:CommonProgramFiles }
$adobe = Join-Path $comuns 'Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe'

# A lista pode levar um instante para mudar depois que o instalador da Adobe termina.
function Wait-Motor([string]$quer) { for ($i = 0; $i -lt 20 -and [string](Get-Motor) -ne $quer; $i++) { Start-Sleep -Milliseconds 500 }; [string](Get-Motor) -eq $quer }
function Pare([string]$t) { Write-Host ''; Write-Host $t -ForegroundColor Yellow; exit 1 }

# A lista de plug-ins do próprio Premiere diz qual motor está instalado.
function Get-Motor {
  if (-not (Test-Path -LiteralPath $lista)) { return $null }
  try { $j = [IO.File]::ReadAllText($lista) | ConvertFrom-Json } catch { return $null }
  $p = $j.plugins | Where-Object { $_.pluginId -eq "$ID.motor" -and $_.status -eq 'enabled' } | Select-Object -First 1
  if ($p) { [string]$p.versionString } else { $null }
}
function Invoke-Adobe([string]$verbo, [string]$alvo) {
  $p = Start-Process -FilePath $adobe -ArgumentList $verbo, "`"$alvo`"" -PassThru -WindowStyle Hidden
  if (-not $p.WaitForExit(120000)) { Pare 'O instalador da Adobe não terminou em 2 minutos. Abra o aplicativo Creative Cloud e tente de novo.' }
}

if (Get-Process -Name 'Adobe Premiere Pro' -ErrorAction SilentlyContinue) { Pare 'Feche o Premiere e tente de novo. Nada foi mudado.' }
if (Test-Path -LiteralPath $destino) {
  if ((Get-Item -LiteralPath $destino -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { Pare "A pasta $destino é um link de desenvolvimento. Nada foi mudado." }
  $m = Join-Path $destino 'CSXS\manifest.xml'
  if (-not (Test-Path -LiteralPath $m) -or -not (Select-String -LiteralPath $m -SimpleMatch "ExtensionBundleId=`"$ID`"" -Quiet)) { Pare "A pasta $destino existe e não parece ser da Sinuosa. Nada foi mudado." }
}

if ($Remover) {
  if (Test-Path -LiteralPath $destino) { Remove-Item -LiteralPath $destino -Recurse -Force }
  Write-Host 'Janela removida.'
  if (Get-Motor) {
    if (Test-Path -LiteralPath $adobe) { Invoke-Adobe '/remove' $MOTOR; [void](Wait-Motor '') }
    if (Get-Motor) { Pare "O motor ficou. Tire o `"$MOTOR`" no aplicativo Creative Cloud, em Plug-ins." }
  }
  Write-Host 'Motor removido. As suas curvas salvas continuam em %APPDATA%\Sinuosa.'
  exit 0
}

# Confere o pacote inteiro antes de mexer em qualquer coisa.
$painel = Join-Path $PSScriptRoot 'painel'
$ccx = @("$PSScriptRoot\sinuosa-motor.ccx", "$PSScriptRoot\dist\sinuosa-motor.ccx") | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $ccx) { Pare 'Falta o sinuosa-motor.ccx. Baixou o zip? Extraia tudo antes. Está na pasta do código? Rode empacota.ps1 primeiro.' }
foreach ($f in 'index.html', 'ligada.js', 'encaixe.ps1', 'modelo.prproj', 'CSXS\manifest.xml') { if (-not (Test-Path -LiteralPath "$painel\$f")) { Pare "Pacote incompleto: falta painel\$f." } }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [IO.Compression.ZipFile]::OpenRead($ccx)
try { $r = New-Object IO.StreamReader $z.GetEntry('manifest.json').Open(); $versao = [string]($r.ReadToEnd() | ConvertFrom-Json).version; $r.Dispose() } finally { $z.Dispose() }
if (([xml][IO.File]::ReadAllText("$painel\CSXS\manifest.xml")).ExtensionManifest.ExtensionBundleVersion -ne $versao) { Pare 'A janela e o motor são de versões diferentes. Nada foi mudado.' }
if (-not (Test-Path -LiteralPath $adobe)) { Pare 'Falta o aplicativo Creative Cloud da Adobe: é ele que instala o motor. Nada foi mudado.' }

# O motor primeiro: sem ele a janela não teria com quem falar.
$tem = Get-Motor
if ($tem -ne $versao) {
  if ($tem -and [version]$tem -gt [version]$versao) { Invoke-Adobe '/remove' $MOTOR; [void](Wait-Motor '') }
  Invoke-Adobe '/install' $ccx
  if (-not (Wait-Motor $versao)) { Pare 'O instalador da Adobe não pôs o motor. Confira se o Premiere Pro 25.6, 2026 ou 2027 está instalado e tente de novo.' }
}
Write-Host "Motor $versao instalado."

if (Test-Path -LiteralPath $destino) { Remove-Item -LiteralPath $destino -Recurse -Force }
New-Item -ItemType Directory -Force -Path $destino | Out-Null
Copy-Item -Path "$painel\*" -Destination $destino -Recurse -Force
foreach ($f in 'LICENSE', 'NOTICE') { if (Test-Path -LiteralPath "$PSScriptRoot\$f") { Copy-Item -LiteralPath "$PSScriptRoot\$f" -Destination $destino } }
[IO.File]::WriteAllText("$destino\trava.json", (@{ projeto = $Projeto; vinculo = $Projeto } | ConvertTo-Json -Compress))
Write-Host "Janela instalada em $destino"

foreach ($v in 11..14) {
  $k = "HKCU:\Software\Adobe\CSXS.$v"
  if (-not (Test-Path $k)) { New-Item -Path $k -Force | Out-Null }
  if ((Get-ItemProperty -Path $k -Name PlayerDebugMode -ErrorAction SilentlyContinue).PlayerDebugMode -ne '1') { New-ItemProperty -Path $k -Name PlayerDebugMode -Value '1' -PropertyType String -Force | Out-Null }
}
Write-Host ''
Write-Host 'Pronto. Abra o Premiere e selecione um clipe com keyframes: a Sinuosa aparece sobre o Effect Controls.' -ForegroundColor Green
