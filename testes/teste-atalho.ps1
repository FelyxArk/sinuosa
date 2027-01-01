# Tecla do menu e regra do foco, sem Premiere.
$t=Get-Content (Join-Path $PSScriptRoot '..\painel\encaixe.ps1') -Raw; $m=[regex]::Match($t,"(?s)@'\r?\n(.*?)\r?\n'@"); Add-Type -ReferencedAssemblies System.Drawing,System.Windows.Forms -TypeDefinition $m.Groups[1].Value
$ruim=0; function Ok($n,$a,$b){ if("$a" -ne "$b"){ $script:ruim++; "RUIM ${n}: $a, esperava $b" } }
foreach($c in @(@('F1',0x70,0),@('F12',0x7B,0),@('Shift+5',0x35,2),@('Ctrl+Alt+K',0x4B,5),@('Page Up',0x21,0),@('Home',0x24,0),@('Teclado 5',0,0),@('Xis+K',0,0),@('Ctrl++',0,0))){ [S]::Tecla($c[0]); Ok $c[0] "$([S]::vk)" "$($c[1])"; if($c[1]){ Ok "$($c[0]) mods" ([S]::mods) $c[2] } }
# O painel, a timeline e o atalho nos 10 idiomas do Premiere, em menus de verdade que nunca aparecem. Textos dos arquivos de traducao dele.
Add-Type 'using System;using System.Runtime.InteropServices;public class Mn{[DllImport("user32.dll")] public static extern IntPtr CreateMenu();[DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern bool AppendMenu(IntPtr m,uint f,UIntPtr id,string t);[DllImport("user32.dll")] public static extern bool DestroyMenu(IntPtr m);}'
function Poe($m,$t,$id,$f=0){ [void][Mn]::AppendMenu($m,$f,[UIntPtr][uint64]$id,$t) }
$idiomas=@(
 @('en','&Sequence','Effect Controls',"Shift+5",0x35,2,'&Timelines'), @('pt','&Sequência','Controles de efeitos',"Shift+5",0x35,2,'Linhas de &tempo'), @('es','&Secuencia','Controles de efectos',"Mayús+5",0x35,2,'&Líneas de tiempo'),
 @('fr','&Séquence',"Options d'effet","Maj+5",0x35,2,'&Séquences'), @('de','&Sequenz','Effekteinstellungen',"Strg+Umschalt+K",0x4B,3,'Schni&ttfenster'), @('it','&Sequenza','Controllo effetti',"Maiusc+5",0x35,2,'&Timeline'),
 @('ja','シーケンス(&S)','エフェクトコントロール',"Shift+5",0x35,2,'タイムライン(&T)'), @('ko','시퀀스(&S)','효과 컨트롤',"F1",0x70,0,'타임라인(&T)'), @('zh','序列(&S)','效果控件',"Shift+5",0x35,2,'时间轴(&T)'), @('ru','&Последовательность','Элементы управления эффектами',"Shift+5",0x35,2,'&Таймлайны'))
foreach($i in $idiomas){ $barra=[Mn]::CreateMenu(); $seq=[Mn]::CreateMenu(); $jan=[Mn]::CreateMenu(); $tls=[Mn]::CreateMenu(); $falso=[Mn]::CreateMenu()
 # Fora do menu Window ha um submenu com o mesmo nome e um item marcado: nao pode valer.
 Poe $falso 'engano' 900 8; Poe $seq $i[6] $falso.ToInt64() 0x10; Poe $tls 'Seq A' 501; Poe $tls 'Seq B' 502 8; Poe $jan 'Outro' 400 8; Poe $jan "$($i[2])`t$($i[3])" 410; Poe $jan $i[6] $tls.ToInt64() 0x10; Poe $barra $i[1] $seq.ToInt64() 0x10; Poe $barra 'x' $jan.ToInt64() 0x10
 Ok "$($i[0]) painel" ([S]::Item($barra,[S]::NOMES_PAINEL)) 410; Ok "$($i[0]) timeline aberta" ([S]::Marcada([S]::MenuJanela($barra),$false)) 502; [S]::Tecla($i[3]); Ok "$($i[0]) atalho" "$([S]::vk) $([S]::mods)" "$($i[4]) $($i[5])"; [void][Mn]::DestroyMenu($barra) }
$vazio=[Mn]::CreateMenu(); Poe $vazio 'Effect Controls 2' 1; Ok 'nome parecido nao vale' ([S]::Item($vazio,[S]::NOMES_PAINEL)) 0; Ok 'sem menu Window' ([S]::Marcada([S]::MenuJanela($vazio),$false)) 0
foreach($c in @(@('Re Pág',0x21),@('Bild-ab',0x22),@('Fim',0x23),@('Fin',0x23),@('Pos1',0x24),@('Início x',0))){ [S]::Tecla($c[0]); Ok $c[0] "$([S]::vk)" "$($c[1])" }
# Com o Premiere instalado, confere os nomes nos arquivos dele.
foreach($ano in 2025,2026,2027){ $dic="C:\Program Files\Adobe\Adobe Premiere Pro $ano\Dictionaries"; if(Test-Path $dic){ foreach($p in Get-ChildItem $dic -Directory){ foreach($f in Get-ChildItem $p.FullName -Filter 'zdictionary_PPRO_*.dat'){ $tx=[IO.File]::ReadAllText($f.FullName)
 foreach($g in @(@('NOMES_PAINEL','/EffectControls'),@('NOMES_TIMELINE','/Timelines'))){ foreach($x in [regex]::Matches($tx,'(?m)^"\$\$\$[^"=]*'+$g[1]+'=([^"\r\n]*)"')){ $n=[S]::Limpo($x.Groups[1].Value); if($n -in 'Effect Controls','Timelines' -and $p.Name -ne 'en_US'){continue}; $conferidos++; if([array]::IndexOf([S]::$($g[0]),$n) -lt 0){ $ruim++; "RUIM $ano $($p.Name): falta '$n'" } } } } } } }
foreach($c in @(@('Adobe Premiere - D:\a\b *',$true),@('Adobe Premiere Pro 2025 - D:\a\b',$true),@('Adobe Premiere Pro - x',$true),@('Adobe Premiere Pro',$false),@('Adobe Premiere',$false),@('Sinuosa',$false))){ Ok "titulo $($c[0])" ([S]::Principal($c[0])) $c[1] }
# Quando abre e fecha. Cada passo: tempo em ms, tecla (1 apertada, 0 solta), onde esta o foco (1 Effect Controls ou Sinuosa, 0 outro painel,
# -1 menu, aviso ou outro programa) e, se precisar, o que mais: X clique fora, V painel escondido, N tecla que nao e para o Premiere,
# B botao liga, D botao desliga, L acabou de puxar a linha. O resultado e o estado depois de cada passo: A aberta, - fechada.
function Seq($n,$passos,$espera){ $q=New-Object Regra; [void]$q.Passo(0,0,$true,0,$true,$false); $r=''
 foreach($p in $passos){ $m="$($p[3])"; if($m -match 'B'){$q.Botao($true,$p[0])}; if($m -match 'D'){$q.Botao($false,$p[0])}; if($m -match 'L'){$q.Gesto($p[0])}
  [void]$q.Passo($p[0],$(if($p[1]){0x8001}else{0}),$m -notmatch 'N',$p[2],$m -notmatch 'V',$m -match 'X'); $r+=$(if($q.on){'A'}else{'-'}) }; Ok $n $r $espera }
Seq 'painel na tela, foco na timeline: um toque abre, outro fecha' @(@(50,0,0),@(100,1,0),@(150,0,0),@(250,0,1),@(900,0,1),@(1000,1,1),@(1050,0,1)) '-AAAA--'
Seq 'painel na tela: abre uma vez, mesmo com o Premiere trocando o foco na mesma volta' @(@(50,0,0),@(100,1,1),@(200,0,1)) '-AA'
Seq 'painel na tela, e o Premiere demora a trazer o foco: continua aberta' @(@(50,0,0),@(100,1,0),@(150,0,0),@(2500,0,0),@(2600,0,1),@(3200,0,1)) '-AAAAA'
Seq 'um toque, clique na timeline, um toque: abre, fecha sozinha, abre' @(@(50,0,0),@(100,1,0),@(150,0,1),@(900,0,1),@(1000,0,0,'X'),@(1300,0,0),@(1400,1,0),@(1450,0,1)) '-AAAA-AA'
Seq 'ja no painel: um toque abre, outro fecha' @(@(50,0,1),@(100,1,1),@(200,0,1),@(900,1,1),@(950,0,1)) '-AA--'
Seq 'fechou pela tecla e o Premiere mudou o foco sozinho: um toque abre de novo' @(@(50,0,1),@(100,1,1),@(200,0,1),@(900,1,1),@(950,0,0),@(1900,1,0),@(1950,0,1),@(2600,1,1),@(2650,0,0),@(3300,1,0)) '-AA--AA--A'
Seq 'painel escondido: o toque so traz, e o seguinte abre' @(@(50,0,0,'V'),@(100,1,0,'V'),@(200,0,1),@(900,0,1),@(1000,1,1),@(1050,0,1)) '----AA'
Seq 'painel escondido, e o Premiere ja o traz na mesma volta da tecla: nao abre' @(@(50,0,0,'V'),@(100,1,1),@(200,0,1)) '---'
Seq 'painel escondido, dois toques antes de ele chegar: abre quando chega' @(@(50,0,0,'V'),@(100,1,0,'V'),@(150,0,0,'V'),@(300,1,0,'V'),@(350,0,0,'V'),@(700,0,1)) '-----A'
Seq 'painel escondido, dois toques, e ele nunca chega' @(@(50,0,0,'V'),@(100,1,0,'V'),@(150,0,0,'V'),@(300,1,0,'V'),@(350,0,0,'V'),@(3400,0,0,'V'),@(3500,0,1)) '-------'
Seq 'painel escondido, dois toques e um clique em outro painel: desiste' @(@(50,0,0,'V'),@(100,1,0,'V'),@(150,0,0,'V'),@(300,1,0,'V'),@(350,0,0,'V'),@(600,0,0,'VX'),@(900,0,1)) '-------'
Seq 'aberta, e nao da para saber o foco na hora da tecla: um toque fecha' @(@(50,0,0),@(100,1,0),@(200,0,1),@(900,0,1),@(1000,1,-1),@(1050,0,1)) '-AAA--'
Seq 'tecla presa vale um toque' @(@(50,0,1),@(100,1,1),@(600,1,1),@(1100,1,1),@(1200,0,1)) '-AAAA'
Seq 'outro painel em foco: fecha sozinha e continua fechada na volta' @(@(50,0,1),@(100,1,1),@(600,0,1),@(700,0,0),@(850,0,0),@(950,0,0),@(1200,0,1)) '-AAAA--'
Seq 'foco que passa por outro painel num instante nao fecha' @(@(50,0,1),@(100,1,1),@(600,0,1),@(700,0,0),@(800,0,1),@(950,0,0),@(1000,0,1),@(1500,0,1)) '-AAAAAAA'
Seq 'tecla logo depois de clicar em outro painel: fica aberta' @(@(50,0,1),@(100,1,1),@(600,0,1),@(700,0,0,'X'),@(760,1,0),@(800,0,1),@(1500,0,1)) '-AAAAAA'
Seq 'menu, aviso ou outro programa: fica como esta' @(@(50,0,1),@(100,1,1),@(600,0,1),@(700,0,-1),@(9000,0,-1),@(9100,0,1),@(9200,1,1)) '-AAAAA-'
Seq 'foi para outro programa e voltou direto na timeline' @(@(50,0,1),@(100,1,1),@(600,0,1),@(700,0,-1),@(9000,0,0,'X'),@(9300,0,0)) '-AAAA-'
Seq 'tecla em outro programa nao conta' @(@(50,0,1),@(100,1,-1,'N'),@(200,0,-1),@(300,1,-1,'N')) '----'
Seq 'painel atras de outra aba: a tecla nao abre' @(@(50,0,1),@(100,1,1,'V'),@(200,0,1)) '---'
Seq 'painel ficou escondido: fecha' @(@(50,0,1),@(100,1,1),@(600,0,-1,'V'),@(900,0,-1,'V')) '-AA-'
Seq 'botao, vindo de outro painel: espera o foco chegar' @(@(100,0,0,'B'),@(1500,0,0),@(1600,0,1),@(2100,0,1),@(2200,0,0),@(2500,0,0)) 'AAAAA-'
Seq 'botao, o foco nao veio e a pessoa clicou fora' @(@(100,0,0,'B'),@(1500,0,0),@(1600,0,0,'X'),@(1900,0,0)) 'AAA-'
Seq 'botao fecha' @(@(50,0,1),@(100,0,1,'B'),@(900,0,1,'D')) '-A-'
Seq 'linha ate a timeline: continua aberta ate clicar fora' @(@(50,0,1),@(100,1,1),@(600,0,1),@(3000,0,0,'L'),@(9000,0,0),@(9100,0,0,'X'),@(9400,0,0)) '-AAAAA-'
# De que painel e a janela em foco, com janelas de verdade que nunca aparecem na tela.
function Jan($txt,$pai){ $c=New-Object Windows.Forms.Panel; $c.Text=$txt; if($pai){$pai.Controls.Add($c)}; [void]$c.Handle; $c }
$raiz=New-Object Windows.Forms.Form; [void]$raiz.Handle; $tab='DroverLord - TabPanel Window'; $ec=Jan $tab $raiz; $campo=Jan '' (Jan '' $ec); $tl=Jan $tab $raiz; $busca=Jan '' $tl; $solta=Jan '' $raiz
[S]::main=$raiz.Handle; [S]::ec=$ec.Handle
Ok 'foco no painel' ([S]::Painel($ec.Handle)) 1; Ok 'campo de valor dentro dele' ([S]::Painel($campo.Handle)) 1; Ok 'timeline' ([S]::Painel($tl.Handle)) 0; Ok 'busca de outro painel' ([S]::Painel($busca.Handle)) 0
Ok 'janela sem painel' ([S]::Painel($solta.Handle)) -1; Ok 'sem foco' ([S]::Painel([IntPtr]::Zero)) -1; Ok 'a janela do Premiere' ([S]::Painel($raiz.Handle)) -1
# O laco inteiro, com um Premiere de mentira que nunca aparece: o botao abre, e com o painel escondido a Sinuosa fecha sozinha.
# So janelas deste processo: pode haver uma Sinuosa de verdade aberta no Premiere.
Add-Type 'using System;using System.Text;using System.Runtime.InteropServices;public class Bo{delegate bool P(IntPtr h,IntPtr l);[DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();[DllImport("user32.dll")] static extern bool EnumThreadWindows(uint t,P p,IntPtr l);[DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder s,int n);[DllImport("user32.dll")] static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);public static void Clica(){EnumThreadWindows(GetCurrentThreadId(),(h,l)=>{var s=new StringBuilder(40);GetWindowText(h,s,40);if(s.ToString()=="Sinuosa botao")PostMessage(h,0x201,(IntPtr)1,IntPtr.Zero);return true;},IntPtr.Zero);}}'
$reg=Join-Path ([IO.Path]::GetTempPath()) "sinuosa-atalho-$PID.log"; $tela=New-Object Windows.Forms.Form; [void]$tela.Handle; [S]::win=$tela.Handle; [S]::projeto='*'; [S]::registro=$reg
$passo=0; $rel=New-Object Windows.Forms.Timer; $rel.Interval=400
$rel.Add_Tick({ $script:passo++; if($script:passo -eq 1){ [Bo]::Clica() }; if($script:passo -eq 4){ $rel.Stop(); $tela.Close() } }); $rel.Start()
try{ [S]::Follow() }catch{ Ok 'laco' $_.Exception.InnerException 'sem erro' }
$l=if(Test-Path $reg){ (Get-Content $reg -Encoding Unicode | ForEach-Object { $_.Substring(9) }) -join '; ' }else{ 'nada' }; Ok 'laco inteiro' $l 'botao: abre; fecha sozinha: Effect Controls escondido'
Remove-Item -LiteralPath $reg -ErrorAction SilentlyContinue
if($ruim){exit 1}; "atalho ok ($conferidos nomes conferidos nos arquivos do Premiere)"
