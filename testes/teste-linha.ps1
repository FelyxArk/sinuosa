# Compila o ajudante de janela e confere o que da para conferir sem o Premiere: desenho da linha e a area onde vale soltar.
param([string]$Fotos='')
$t=Get-Content (Join-Path $PSScriptRoot '..\painel\encaixe.ps1') -Raw -Encoding UTF8; $i=$t.IndexOf('Add-Type -Ref'); $f=$t.IndexOf("`n'@",$i)+3; Invoke-Expression $t.Substring($i,$f-$i)
$ruim=0; function Ok($c,$n){ if($c){"ok  $n"}else{"RUIM $n";$script:ruim++} }
$r=New-Object S+R; $r.L=417;$r.T=595;$r.Rr=1918;$r.B=1009; $P={param($x,$y) New-Object Drawing.Point $x,$y}
Ok ([S]::Vale((& $P 700 780),$r,203,1)) 'em cima dos clipes vale'
Ok (-not [S]::Vale((& $P 517 809),$r,203,1)) 'botoes das trilhas nao'
Ok (-not [S]::Vale((& $P 700 640),$r,203,1)) 'regua nao'
Ok (-not [S]::Vale((& $P 700 1000),$r,203,1)) 'barra de rolagem nao'
Ok (-not [S]::Vale((& $P 700 780),$r,-1,1)) 'sem achar onde comecam os clipes, nada vale'
$c=New-Object Drawing.Point; $b=[Fio]::Desenha((& $P 300 200),(& $P 700 420),$true,1,[ref]$c); Ok ($b.Width -eq 424 -and $c.X -eq 288 -and $b.GetPixel(212,122).A -gt 200 -and $b.GetPixel(2,240).A -eq 0) 'desenho da linha'
# A janela de verdade, um instante num canto da tela: fora da linha, o que esta atras tem que continuar aparecendo.
function Foto{ $q=New-Object Drawing.Bitmap 120,90; $g=[Drawing.Graphics]::FromImage($q); $g.CopyFromScreen(4,4,0,0,$q.Size); $g.Dispose(); $q }
$a0=Foto; $j=New-Object Fio; $j.Poe((& $P 16 16),(& $P 104 74),$true,1,"",9999); [Windows.Forms.Application]::DoEvents(); Start-Sleep -Milliseconds 120; $a1=Foto; $j.Close(); $fora=0;$linha=0
for($y=0;$y -lt 90;$y+=2){for($x=0;$x -lt 120;$x+=2){ $dist=[Math]::Abs(($x-12)*58-($y-12)*88)/105.4; $muda=$a0.GetPixel($x,$y).ToArgb() -ne $a1.GetPixel($x,$y).ToArgb(); if($dist -gt 9 -and $muda){$fora++}; if($dist -lt 1 -and $x -gt 14 -and $x -lt 98 -and $muda){$linha++} }}
Ok ($fora -lt 20 -and $linha -gt 8) "janela transparente fora da linha (mudou $fora fora, $linha na linha)"
$n=[Fio]::Desenha((& $P 300 200),(& $P 700 420),$true,1,'image 1.jpeg - V1',1920,[ref]$c); $d=[Fio]::Desenha((& $P 300 200),(& $P 700 420),$true,1,'image 1.jpeg - V1',760,[ref]$c); Ok ($n.Width -gt 500 -and $d.Width -lt 430) "nome do clipe ao lado, e do outro lado perto da borda"
if($Fotos){ $n.Save((Join-Path $Fotos 'linha-nome.png')); $b.Save((Join-Path $Fotos 'linha.png')) }
if($Fotos -and (Test-Path "$Fotos\pr.png")){ # a foto real da timeline, pela mesma conta do ajudante
 Add-Type -ReferencedAssemblies System.Drawing 'using System;using System.Drawing;public class DV{static int D(Color a,Color b){return Math.Abs(a.R-b.R)+Math.Abs(a.G-b.G)+Math.Abs(a.B-b.B);}public static int Acha(Bitmap b,int X,int Y,int w,int h){int best=-1,bn=0;for(int x=60;x<w-60;x++){int n=0,tot=0;for(int y=h/8;y<h*7/8;y+=2){tot++;var c=b.GetPixel(X+x,Y+y);if(D(c,b.GetPixel(X+x-1,Y+y))>8&&D(c,b.GetPixel(X+x+1,Y+y))>8)n++;}if(best<0&&n*5>tot*3){bn=n;best=x;}else if(best>=0&&x==best+1&&n>bn){bn=n;best=x;}}return best;}}'
 $d=[DV]::Acha([Drawing.Bitmap]::FromFile("$Fotos\pr.png"),425,603,1501,414); Ok ($d -ge 195 -and $d -le 210) "clipes comecam em $d (visto na foto: 203)" }
if($ruim){exit 1}
