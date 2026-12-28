# Prova o instala.ps1 com um computador de mentira: nada é instalado e o registro do Windows não é tocado.
# As funções abaixo entram no lugar dos comandos do PowerShell; pastas e o instalador da Adobe ficam numa pasta temporária.
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot
$tmp = Join-Path ([IO.Path]::GetTempPath()) "sinuosa-teste-$PID"
$antes = $env:APPDATA, $env:CommonProgramW6432, $env:CommonProgramFiles
$script:falhas = 0
function Confere($nome, $ok) { if ($ok) { "ok     $nome" } else { $script:falhas++; "FALHOU $nome" } }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem

# --- o computador de mentira ---
$global:SIN = @{ aberto = $false; adobe = @(); reg = @{}; poe = $true; tira = $true; atraso = $null; esperas = 0; lista = '' }
function global:Get-Process { if ($global:SIN.aberto) { 'premiere' } }
function global:Grava-Lista($v) { New-Item -ItemType Directory -Force -Path (Split-Path $global:SIN.lista) | Out-Null; $p = @(@{ pluginId = 'com.outro'; status = 'enabled'; versionString = '9.0.0' }); if ($v) { $p += @{ pluginId = 'com.felix.sinuosa.motor'; status = 'enabled'; versionString = $v } }; [IO.File]::WriteAllText($global:SIN.lista, (@{ plugins = $p } | ConvertTo-Json -Depth 4)) }
function global:Start-Process { param($FilePath, $ArgumentList, [switch]$PassThru, $WindowStyle)
  if (-not $FilePath.StartsWith($env:CommonProgramFiles)) { throw 'instalador real!' }
  $global:SIN.adobe += $ArgumentList[0]
  if ($ArgumentList[0] -eq '/install' -and $global:SIN.poe) { $z = [IO.Compression.ZipFile]::OpenRead($ArgumentList[1].Trim('"')); $r = New-Object IO.StreamReader $z.GetEntry('manifest.json').Open(); Grava-Lista ($r.ReadToEnd() | ConvertFrom-Json).version; $r.Dispose(); $z.Dispose() }
  if ($ArgumentList[0] -eq '/remove' -and $global:SIN.tira) { Grava-Lista $null }
  $o = New-Object psobject; $o | Add-Member ScriptMethod WaitForExit { param($ms) $true }; $o }
function global:Start-Sleep { param($Milliseconds) $global:SIN.esperas++; if ($global:SIN.atraso -and $global:SIN.esperas -ge 3) { Grava-Lista $global:SIN.atraso; $global:SIN.atraso = $null } }
function global:Get-ItemProperty { param($Path, $Name, $ErrorAction) [pscustomobject]@{ PlayerDebugMode = $global:SIN.reg[$Path] } }
function global:New-ItemProperty { param($Path, $Name, $Value, $PropertyType, [switch]$Force) $global:SIN.reg[$Path] = "$PropertyType $Name=$Value" }
function global:New-Item { param($Path, $ItemType, [switch]$Force) if ("$Path" -like 'HKCU:*') { return }; Microsoft.PowerShell.Management\New-Item @PSBoundParameters }
function global:Write-Host { param($Object, $ForegroundColor) $global:SIN.texto += "$Object`n" }

try {
  # O pacote de verdade, extraído.
  $zip = Get-ChildItem "$raiz\dist\Sinuosa-*.zip" | Sort-Object LastWriteTime | Select-Object -Last 1
  if (-not $zip) { throw 'Rode empacota.ps1 antes.' }
  [IO.Compression.ZipFile]::ExtractToDirectory($zip.FullName, "$tmp\pacote")
  $pac = "$tmp\pacote\Sinuosa"; $versao = $zip.BaseName -replace '^Sinuosa-', ''
  $env:APPDATA = "$tmp\Perfil do João"; $env:CommonProgramFiles = "$tmp\comuns"; $env:CommonProgramW6432 = "$tmp\comuns"
  $global:SIN.lista = "$env:APPDATA\Adobe\UXP\PluginsInfo\v1\premierepro.json"
  $upia = "$tmp\comuns\Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe"
  $dir = "$env:APPDATA\Adobe\CEP\extensions\com.felix.sinuosa"
  Microsoft.PowerShell.Management\New-Item -ItemType Directory -Force -Path (Split-Path $upia), $env:APPDATA | Out-Null
  function Roda { $global:SIN.texto = ''; $global:SIN.adobe = @(); $global:LASTEXITCODE = 0; & "$pac\instala.ps1" @args; $script:cod = $LASTEXITCODE }

  Roda; Confere 'sem o Creative Cloud: recusa e não copia' ($cod -eq 1 -and $global:SIN.texto -match 'Creative Cloud' -and -not (Test-Path $dir))
  [IO.File]::WriteAllText($upia, '')
  $global:SIN.aberto = $true; Roda; Confere 'Premiere aberto: recusa' ($cod -eq 1 -and $global:SIN.texto -match 'Feche o Premiere' -and -not (Test-Path $dir))
  $global:SIN.aberto = $false; $global:SIN.poe = $false; Roda; Confere 'a Adobe não pôs o motor: avisa e não copia a janela' ($cod -eq 1 -and -not (Test-Path $dir) -and $global:SIN.reg.Count -eq 0)
  $global:SIN.poe = $true; $global:SIN.reg['HKCU:\Software\Adobe\CSXS.12'] = '1'; Roda
  $t = [IO.File]::ReadAllText("$dir\trava.json") | ConvertFrom-Json
  Confere 'instala motor e janela' ($cod -eq 0 -and "$($global:SIN.adobe)" -eq '/install' -and (Test-Path "$dir\CSXS\manifest.xml") -and (Test-Path "$dir\LICENSE") -and -not (Test-Path "$dir\Instalar.cmd"))
  Confere 'libera todos os projetos, com Parent link' ($t.projeto -eq '*' -and $t.vinculo -eq '*')
  Confere 'liga PlayerDebugMode só onde falta' ($global:SIN.reg.Count -eq 4 -and $global:SIN.reg['HKCU:\Software\Adobe\CSXS.12'] -eq '1' -and $global:SIN.reg['HKCU:\Software\Adobe\CSXS.11'] -eq 'String PlayerDebugMode=1')
  [IO.File]::WriteAllText("$dir\velho.js", ''); Roda -Projeto 'São João.prproj'; $t = [IO.File]::ReadAllText("$dir\trava.json") | ConvertFrom-Json
  Confere 'repetir: não reinstala o motor, tira arquivo velho, aceita um projeto só' ($cod -eq 0 -and $global:SIN.adobe.Count -eq 0 -and -not (Test-Path "$dir\velho.js") -and $t.projeto -eq 'São João.prproj' -and $t.vinculo -eq 'São João.prproj')
  Grava-Lista '99.0.0'; Roda; Confere 'voltar de versão: tira o motor mais novo antes' ($cod -eq 0 -and "$($global:SIN.adobe)" -eq '/remove /install')
  Grava-Lista $null; $global:SIN.poe = $false; $global:SIN.esperas = 0; $global:SIN.atraso = $versao; Roda; Confere 'a lista da Adobe demora: espera e segue' ($cod -eq 0 -and $global:SIN.esperas -eq 3); $global:SIN.poe = $true
  $global:SIN.tira = $false; Roda -Remover; Confere 'o motor não saiu: avisa' ($cod -eq 1 -and $global:SIN.texto -match 'O motor ficou' -and -not (Test-Path $dir))
  $global:SIN.tira = $true; Microsoft.PowerShell.Management\New-Item -ItemType Directory -Force "$env:APPDATA\Sinuosa" | Out-Null; [IO.File]::WriteAllText("$env:APPDATA\Sinuosa\curvas.json", '[]'); Roda; Roda -Remover
  Confere 'remove as duas peças e guarda as curvas' ($cod -eq 0 -and -not (Test-Path $dir) -and [IO.File]::ReadAllText($global:SIN.lista) -notmatch 'sinuosa' -and (Test-Path "$env:APPDATA\Sinuosa\curvas.json"))
  Microsoft.PowerShell.Management\New-Item -ItemType Directory -Force $dir | Out-Null; [IO.File]::WriteAllText("$dir\algo.txt", ''); Roda; $a = $cod; Roda -Remover
  Confere 'pasta que não é da Sinuosa: não mexe' ($a -eq 1 -and $cod -eq 1 -and (Test-Path "$dir\algo.txt")); Remove-Item -LiteralPath $dir -Recurse -Force
  Remove-Item "$pac\sinuosa-motor.ccx"; Roda; Confere 'pacote incompleto: recusa' ($cod -eq 1 -and $global:SIN.texto -match 'Falta o sinuosa-motor')
} finally {
  $env:APPDATA, $env:CommonProgramW6432, $env:CommonProgramFiles = $antes
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
}
if ($script:falhas) { "$($script:falhas) falha(s)"; exit 1 } else { 'instalador ok' }
