# Monta o motor (dist\sinuosa-motor.ccx) e o pacote de publicação (dist\Sinuosa-<versão>.zip). Não instala nada.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$aqui = $PSScriptRoot; $dist = "$aqui\dist"
New-Item -ItemType Directory -Force -Path $dist | Out-Null

# A versão mora em quatro lugares: todos têm de concordar.
$x = ([xml][IO.File]::ReadAllText("$aqui\painel\CSXS\manifest.xml")).ExtensionManifest
$js = [regex]::Match([IO.File]::ReadAllText("$aqui\motor\main.js"), "VERSAO\s*=\s*['""]([\d.]+)['""]").Groups[1].Value
$versoes = @($x.ExtensionBundleVersion, $x.ExtensionList.Extension.Version, ([IO.File]::ReadAllText("$aqui\motor\manifest.json") | ConvertFrom-Json).version, $js)
if (@($versoes | Select-Object -Unique).Count -ne 1 -or $versoes[0] -notmatch '^\d+\.\d+\.\d+$') { throw "As versões não batem: $($versoes -join ', ')" }
$v = $versoes[0]

function Write-Zip([string]$arquivo, [Collections.IDictionary]$itens) {
  if (Test-Path -LiteralPath $arquivo) { Remove-Item -LiteralPath $arquivo }
  $z = [IO.Compression.ZipFile]::Open($arquivo, 'Create')
  try { foreach ($n in $itens.Keys) { [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $itens[$n], $n) } } finally { $z.Dispose() }
}

$ccx = "$dist\sinuosa-motor.ccx"; $m = [ordered]@{}
foreach ($f in 'manifest.json', 'index.html', 'main.js') { $m[$f] = "$aqui\motor\$f" }
Write-Zip $ccx $m

# trava.json: sem ele a Sinuosa não mexe em projeto nenhum. O pacote sai liberado para todos.
$trava = "$dist\trava-do-pacote.json"; [IO.File]::WriteAllText($trava, '{"projeto":"*","vinculo":"*"}')
$p = [ordered]@{}
Get-ChildItem -LiteralPath "$aqui\painel" -Recurse -File -Force | Where-Object { $_.Name -notin '.debug', 'trava.json' -and $_.Extension -ne '.tmp' } | Sort-Object FullName | ForEach-Object {
  $p['Sinuosa/painel/' + $_.FullName.Substring("$aqui\painel\".Length).Replace('\', '/')] = $_.FullName
}
$p['Sinuosa/painel/trava.json'] = $trava
$p['Sinuosa/sinuosa-motor.ccx'] = $ccx
foreach ($f in 'instala.ps1', 'Instalar.cmd', 'Remover.cmd', 'LICENSE', 'NOTICE') { $p["Sinuosa/$f"] = "$aqui\$f" }
$p['Sinuosa/LEIA-ME.txt'] = "$aqui\docs\LEIA-ME.txt"
$zip = "$dist\Sinuosa-$v.zip"; Write-Zip $zip $p
Remove-Item -LiteralPath $trava
"$zip"
"$($p.Count) arquivos, $((Get-Item -LiteralPath $zip).Length) bytes, SHA-256 $((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash)"
