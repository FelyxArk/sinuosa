# Tecla do menu e regra do foco, sem Premiere.
$t=Get-Content (Join-Path $PSScriptRoot '..\painel\encaixe.ps1') -Raw; $m=[regex]::Match($t,"(?s)@'\r?\n(.*?)\r?\n'@"); Add-Type -ReferencedAssemblies System.Drawing,System.Windows.Forms -TypeDefinition $m.Groups[1].Value
$ruim=0; function Ok($n,$a,$b){ if("$a" -ne "$b"){ $script:ruim++; "RUIM ${n}: $a, esperava $b" } }
foreach($c in @(@('F1',0x70,0),@('F12',0x7B,0),@('Shift+5',0x35,2),@('Ctrl+Alt+K',0x4B,5),@('Page Up',0x21,0),@('Home',0x24,0),@('Teclado 5',0,0),@('Xis+K',0,0),@('Ctrl++',0,0))){ [S]::Tecla($c[0]); Ok $c[0] "$([S]::vk)" "$($c[1])"; if($c[1]){ Ok "$($c[0]) mods" ([S]::mods) $c[2] } }
$cima=0; $baixo=0x8001; $presa=0x8000; $rapida=1
function Seq($n,$passos,$espera){ [void][S]::Decide(0x8000,$false,$true); [void][S]::Decide(0,$false,$true); $r=''; foreach($p in $passos){ $r+=[int][S]::Decide($p[0],$p[1],$(if($p.Count -gt 2){$p[2]}else{$true})) }; Ok $n $r $espera }
Seq 'em foco' @(@(0,$true),@(0x8001,$true),@(0x8001,$true),@(0,$true)) '0100'
Seq 'de outro painel: so abre' @(@(0,$false),@(0x8001,$true),@(0x8000,$true),@(0,$true)) '0200'
Seq 'de outro painel e depois de novo' @(@(0,$false),@(0x8001,$true),@(0,$true),@(0x8001,$true)) '0201'
Seq 'toque rapido entre duas voltas' @(@(0,$true),@(1,$true),@(0,$true)) '010'
Seq 'repeticao de tecla presa' @(@(0,$true),@(0x8001,$true),@(0x8001,$true),@(1,$true),@(0,$true)) '01000'
Seq 'com Ctrl a mais' @(@(0,$true),@(0x8001,$true,$false),@(0,$true)) '000'
if($ruim){exit 1}; 'atalho ok'
