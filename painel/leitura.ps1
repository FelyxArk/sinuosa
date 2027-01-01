# Le o que esta selecionado no Effect Controls a partir de uma imagem do proprio painel: o Premiere nao oferece essa informacao.
# Leia-Selecao devolve, para cada linha com texto, o nome, se esta marcada, se tem o cronometro azul e os keyframes (azuis = selecionados).
param([string]$Idioma='')
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -ReferencedAssemblies System.Drawing @'
using System; using System.Collections.Generic; using System.Drawing; using System.Drawing.Drawing2D; using System.Drawing.Imaging; using System.IO; using System.Runtime.InteropServices; using System.Text;
public static class LeEC {
 static byte[] a; static int st,w,h; static int I(int x,int y){return y*st+x*4;} static int L(int q){return a[q]+a[q+1]+a[q+2];}
 static bool Azul(int q){int b=a[q],g=a[q+1],r=a[q+2];return b>=100&&b-r>50&&g-r>15;}
 public static MemoryStream Abre(Bitmap b,int larg,int zoom){ w=b.Width;h=b.Height; var d=b.LockBits(new Rectangle(0,0,w,h),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);st=d.Stride;a=new byte[st*h];Marshal.Copy(d.Scan0,a,0,a.Length);b.UnlockBits(d);
  using(var r=new Bitmap(larg*zoom,h*zoom,PixelFormat.Format32bppArgb)){using(var g=Graphics.FromImage(r)){g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.DrawImage(b,new Rectangle(0,0,larg*zoom,h*zoom),new Rectangle(0,0,larg,h),GraphicsUnit.Pixel);} var m=new MemoryStream();r.Save(m,ImageFormat.Bmp);m.Position=0;return m;} }
 // Cor mais comum de uma faixa: o fundo, mesmo com texto por cima.
 static int Fundo(int x0,int x1,int y){var n=new Dictionary<int,int>();int best=0,bn=0;for(int x=Math.Max(0,x0);x<Math.Min(w,x1);x++){int q=I(x,y),c=a[q]|a[q+1]<<8|a[q+2]<<16,k;n.TryGetValue(c,out k);n[c]=++k;if(k>bn){bn=k;best=c;}}return (best&255)+(best>>8&255)+(best>>16&255);}
 static string J(string s){var o=new StringBuilder();foreach(char c in s)o.Append(c<32||c=='"'||c=='\\'?' ':c);return "\""+o+"\"";}
 public static string Linha(string t,double x0,double x1,double yc,int div,double sc){ int y=(int)Math.Round(yc),yt=y-(int)Math.Round(8*sc); if(yt<1||y+7*sc>=h)return null;
  bool m=Math.Abs(Fundo((int)x0,(int)x1+(int)(8*sc),yt)-Fundo((int)(14*sc),(int)(26*sc),yt))>24; int az=0; for(int yy=y-(int)(8*sc);yy<=y+(int)(6*sc);yy++)for(int x=Math.Max(0,(int)(x0-22*sc));x<x0-3*sc;x++)if(Azul(I(x,yy)))az++;
  var ch=new StringBuilder(); int de=-1; int r=(int)Math.Round(4*sc); int fd=Fundo(div+3,w-(int)(27*sc),y-(int)(7*sc)); if(div>0)for(int x=div+3;x<=w-(int)(27*sc);x++){ bool on=false; if(x<w-(int)(27*sc))for(int yy=y-r;yy<=y+r&&!on;yy++)on=L(I(x,yy))-fd>90; if(on&&de<0)de=x; if(!on&&de>=0){ if(x-de>=6*sc&&x-de<=20*sc){int n=0,z=0;for(int xx=de;xx<x;xx++)for(int yy=y-r;yy<=y+r;yy++){int q=I(xx,yy);if(L(q)-fd>90){n++;if(Azul(q))z++;}} if(ch.Length>0)ch.Append(',');ch.Append("["+(de+x)/2+","+(z*2>n?1:0)+"]");} de=-1;} }
  return "{\"s\":"+sc.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"t\":"+J(t)+",\"x\":"+(int)x0+",\"y\":"+y+",\"m\":"+(m?1:0)+",\"a\":"+az+",\"ch\":["+ch+"]}"; } }
'@
[void][Windows.Media.Ocr.OcrEngine,Windows.Foundation.UniversalApiContract,ContentType=WindowsRuntime]
[void][Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation.UniversalApiContract,ContentType=WindowsRuntime]
$script:tarefa=([WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function script:Get-Resposta($o,$t){$k=$script:tarefa.MakeGenericMethod($t).Invoke($null,@($o));if(-not $k.Wait(3000)){throw 'leitura demorou'};$k.Result}
# Com o Premiere em japones, coreano, chines ou russo, o leitor tem que ser o desse idioma, se o Windows o tiver. Nos outros, o de sempre.
$script:motorTexto=$null
if($Idioma -match '^(ja|ko|zh|ru)'){ try{ [void][Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]; $script:motorTexto=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new($Idioma.Replace('_','-'))) }catch{} }
if(-not $script:motorTexto){ $script:motorTexto=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() }
# Em japones, coreano e chines cada letra vem como uma palavra: uma so ja pode ser o comeco do nome. Seta e cronometro ficam longe dele.
function script:Test-Solta($p,$q,[double]$z,[double]$sc){ if($p.Text.Length -gt 2 -or $p.Text -match '^[A-Z][a-z]$'){return $false}
  if($p.Text -notmatch '[぀-ヿ㐀-鿿가-힯]'){return $true}; if(-not $q){return $true}
  (([double]$q.BoundingRect.X-[double]$p.BoundingRect.X-[double]$p.BoundingRect.Width)/$z) -gt 5*$sc }
# script: porque o encaixe carrega este arquivo de dentro de um bloco, e as funcoes precisam continuar existindo depois dele.
function script:Read-Selecao([Drawing.Bitmap]$b,[int]$div,[double]$sc){
  if(-not $script:motorTexto){throw 'o Windows nao tem leitor de texto instalado'}
  $z=2; $larg=[Math]::Min($(if($div -gt 0){$div}else{$b.Width}),[int](520*$sc)); $m=[LeEC]::Abre($b,$larg,$z)
  try{ $d=Get-Resposta ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync([IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($m))) ([Windows.Graphics.Imaging.BitmapDecoder])
    $q=Get-Resposta ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap]); $o=Get-Resposta ($script:motorTexto.RecognizeAsync($q)) ([Windows.Media.Ocr.OcrResult]) } finally { $m.Dispose() }
  $r=foreach($l in $o.Lines){ $t='';$x0=-1.0;$x1=0.0;$y=0.0
    # Junta as palavras do nome e para no espaco grande antes do valor. Setas e o cronometro as vezes viram "letras": saem.
    $pal=@($l.Words); for($i=0;$i -lt $pal.Count;$i++){ $p=$pal[$i]; $k=$p.BoundingRect;$a=[double]$k.X/$z;$e=$a+[double]$k.Width/$z; if($x0 -ge 0 -and $a-$x1 -gt 22*$sc){break}; if($x0 -lt 0 -and $a -lt 80*$sc -and (Test-Solta $p $(if($i+1 -lt $pal.Count){$pal[$i+1]}) $z $sc)){continue}
      if($x0 -lt 0){$x0=$a;$y=([double]$k.Y+[double]$k.Height/2)/$z}; $x1=$e; $t+=$(if($t){' '})+$p.Text }
    if($t){ [LeEC]::Linha($t,$x0,$x1,$y,$div,$sc) } }
  '['+(($r|Where-Object{$_}) -join ',')+']'
}
