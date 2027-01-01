# powershell -File testes/teste-leitura.ps1 : o leitor do Effect Controls numa imagem desenhada aqui. -Ler usa outro arquivo de leitura, para comparar versoes.
param([string]$Ler="$PSScriptRoot\..\painel\leitura.ps1",[string]$Idioma='',[switch]$So)
$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Drawing; if($Idioma){ . $Ler $Idioma }else{ . $Ler }
function Desenha($textos,[double]$sc){ $b=New-Object Drawing.Bitmap ([int](700*$sc)),([int](300*$sc)); $g=[Drawing.Graphics]::FromImage($b); $g.TextRenderingHint='AntiAlias'; $g.Clear([Drawing.Color]::FromArgb(29,29,29))
  $f=New-Object Drawing.Font 'Segoe UI',([single](12*$sc)),([Drawing.FontStyle]::Regular),([Drawing.GraphicsUnit]::Pixel); $c=New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(176,176,176)); $az=New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(64,150,243)); $y=20
  foreach($t in $textos){ if($t[2]){ $g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(70,70,70))),0,[int](($y-2)*$sc),[int](350*$sc),[int](20*$sc)) }; if($t[0]){ $g.DrawString('fx',$f,$c,[single](26*$sc),[single]($y*$sc)); $x=48 }else{ $g.FillEllipse($az,[single](30*$sc),[single](($y+3)*$sc),[single](11*$sc),[single](11*$sc)); $x=56; $g.DrawString('100.0',$f,$az,[single](260*$sc),[single]($y*$sc)) }; $g.DrawString($t[1],$f,$c,[single]($x*$sc),[single]($y*$sc)); $y+=24 }
  $g.Dispose(); $b }
$cena=@(@(1,'Motion',0),@(0,'Position',0),@(0,'Scale',1),@(0,'Scale Width',0),@(0,'Rotation',1),@(0,'Anchor Point',0),@(1,'Opacity',0),@(0,'Opacity',0),@(1,'Gaussian Blur',0),@(0,'Blurriness',0))
foreach($sc in 1,1.25,1.5,2){ $b=Desenha $cena $sc; "$sc "+(Read-Selecao $b ([int](350*$sc)) $sc); $b.Dispose() }
if($So){exit}
$ruim=0; function P($t,$x,$l){ [pscustomobject]@{Text=$t;BoundingRect=[pscustomobject]@{X=[double]$x;Width=[double]$l}} }
function Ok($n,$a,$b){ if($a -ne $b){ "RUIM $n"; $script:ruim++ } }
$ichi=[string][char]0x4F4D; $oki=[string][char]0x7F6E
Ok 'letra chinesa colada na proxima fica' (Test-Solta (P $ichi 100 22) (P $oki 124 22) 2 1) $false; Ok 'icone lido como letra chinesa sai' (Test-Solta (P $ichi 60 22) (P $oki 112 22) 2 1) $true; Ok 'letra sozinha sai' (Test-Solta (P $ichi 60 22) $null 2 1) $true
Ok 'fx fica' (Test-Solta (P 'fx' 50 20) (P 'Motion' 90 60) 2 1) $false; Ok 'seta sai' (Test-Solta (P 'v' 20 10) (P 'Motion' 90 60) 2 1) $true; Ok 'nome comum fica' (Test-Solta (P 'Scale' 90 50) $null 2 1) $false
if($ruim){exit 1}; "leitura ok, leitor $($script:motorTexto.RecognizerLanguage.LanguageTag)"
