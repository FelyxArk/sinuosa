# A linha do Parent link com um Premiere de mentira ocupado: o codigo do ajudante, com mouse, foco e janela trocados por valores do teste.
# Tudo fora da area visivel da tela. -Script: outra versao de encaixe.ps1, para comparar.
param([string]$Script=(Join-Path $PSScriptRoot '..\painel\encaixe.ps1'),[switch]$So)
$t=Get-Content $Script -Raw; $c=[regex]::Match($t,"(?s)@'\r?\n(.*?)\r?\n'@").Groups[1].Value
$i=$c.IndexOf('static int Longe(Point'); $a=$c.Substring(0,$i); $b=$c.Substring($i)
$b=$b.Replace('Tem(','Tst.Tem(').Replace('GetCursorPos(out p)','p=Tst.P').Replace('FocoDe()','Tst.Foco').Replace('WindowFromPoint(p)','Tst.Em').Replace('Mine()','true').Replace('NoVinculo()','true').Replace('tela.Rr','99999').Replace('void Clica(IntPtr tl,R r,Point p){','void Clica(IntPtr tl,R r,Point p){Tst.Cliques.Add(Tst.Q.ElapsedMilliseconds+":"+p.X);if(Tst.Vezes>=0)return;')
$b=[regex]::Replace($b,'Divider\(h,[^;]*?null\)','Tst.Div()'); $a=$a.Replace('public void Poe(Point a,Point b,bool vale,float e,string nome,int fimX){','public void Poe(Point a,Point b,bool vale,float e,string nome,int fimX){if(Tst.Veio<0)Tst.Veio=Tst.Q.ElapsedMilliseconds;Tst.Vezes++;')
$tst=@'
public static class Tst { public static Stopwatch Q=new Stopwatch(); public static long Veio=-1; public static int Vezes; public static bool B,Pediu; public static Point P; public static IntPtr Foco,Em; public static System.Collections.Generic.List<string> Cliques=new System.Collections.Generic.List<string>();
 public static bool Tem(int k){return k==1&&B;} public static int Div(){Thread.Sleep(150);return 100;}
 public class Princ:F.Form{ public IntPtr tl; public int trava; protected override void WndProc(ref F.Message m){ if(m.Msg==0x111){Tst.Pediu=true;Thread.Sleep(trava);Tst.Foco=tl;return;} base.WndProc(ref m);} }
 public static Princ Cria(int trava){Princ f=null;var ok=new ManualResetEvent(false);var t=new Thread(()=>{f=new Princ();f.trava=trava;f.StartPosition=F.FormStartPosition.Manual;f.SetBounds(-6000,-6000,900,500);var p=new F.Panel();p.Text="DroverLord - TabPanel Window";p.SetBounds(0,0,900,500);f.Controls.Add(p);var h=f.Handle;f.tl=p.Handle;
  var tls=new F.MenuItem("Timelines",new[]{new F.MenuItem("Seq 1"){Checked=true}});f.Menu=new F.MainMenu(new[]{new F.MenuItem("Window",new[]{new F.MenuItem("Effect Controls"),tls})});ok.Set();F.Application.Run();});t.SetApartmentState(ApartmentState.STA);t.IsBackground=true;t.Start();ok.WaitOne();return f;}
 static void Poe(string p,string s){System.IO.File.WriteAllText(p,s);}
 // pronta: quando a tela manda o 4 (-1 nunca). solta: quando o botao sobe. responde: a tela confirma o clique final.
 public static string Roda(string pasta,int trava,int pronta,int solta,bool mexe){ Veio=-1;Vezes=0;Pediu=false;Cliques.Clear();B=true;P=mexe?new Point(-5900,-5900):new Point(-5990,-5990);var f=Cria(trava);S.main=f.Handle;S.win=f.Handle;S.ec=IntPtr.Zero;Foco=IntPtr.Zero;Em=f.tl;S.pede=System.IO.Path.Combine(pasta,"linha.txt");S.solta=System.IO.Path.Combine(pasta,"linha.json");S.registro=System.IO.Path.Combine(pasta,"e.log");
  string id=((long)(DateTime.UtcNow-new DateTime(1970,1,1)).TotalMilliseconds).ToString();System.IO.File.Delete(S.solta);System.IO.File.Delete(S.pede+".ok");Poe(S.pede,id+" 10 10");
  var ms=typeof(S).GetMethod("Linha",System.Reflection.BindingFlags.NonPublic|System.Reflection.BindingFlags.Static);Exception er=null;var t=new Thread(()=>{try{ms.Invoke(null,null);}catch(Exception x){er=x.InnerException??x;}});t.SetApartmentState(ApartmentState.STA);Q.Restart();t.Start();bool disse=false;string fim="";
  while(t.IsAlive&&Q.ElapsedMilliseconds<9000){long q=Q.ElapsedMilliseconds;if(mexe&&q>20&&B)P=new Point((int)(-5900+Math.Min(300,q/2)),-5750);if(q>=solta)B=false;if(pronta>=0&&q>=pronta&&!disse){disse=true;Poe(S.pede+".ok",id+"|0|4|");}
   try{var s=System.IO.File.ReadAllText(S.solta);if(s.Contains("\"solta\"")&&fim==""){fim="solta";var n=System.Text.RegularExpressions.Regex.Match(s,"\"n\":(\\d+)").Groups[1].Value;Poe(S.pede+".ok",id+"|"+n+"|0|");}else if(s.Contains("\"fora\""))fim="fora";else if(s.Contains("\"cancelou\""))fim="cancelou";}catch(Exception){} Thread.Sleep(5);}
  bool vivo=t.IsAlive;if(!vivo)try{var s=System.IO.File.ReadAllText(S.solta);if(fim==""&&s.Contains("\"fora\""))fim="fora";}catch(Exception){} f.BeginInvoke((Action)(()=>F.Application.ExitThread()));long p1=Cliques.Count>0?long.Parse(Cliques[0].Split(':')[0]):-1;int ux=Cliques.Count>0?int.Parse(Cliques[Cliques.Count-1].Split(':')[1]):0;
  return string.Join("|",new[]{Veio.ToString(),p1.ToString(),Cliques.Count.ToString(),fim,ux.ToString(),Vezes.ToString(),Q.ElapsedMilliseconds.ToString(),vivo?"PRESO":"",er==null?"":er.ToString()});} }
'@
Add-Type -ReferencedAssemblies System.Drawing,System.Windows.Forms -TypeDefinition ($a+$b+"`n"+$tst)
$pasta=Join-Path ([IO.Path]::GetTempPath()) "sinuosa-linha-$PID"; [void](New-Item -ItemType Directory $pasta); $ruim=0
function Roda($trava,$pronta,$solta,$mexe=$true){ $r=[Tst]::Roda($pasta,$trava,$pronta,$solta,$mexe).Split('|'); [pscustomobject]@{veio=[int]$r[0];clique=[int]$r[1];cliques=[int]$r[2];fim=$r[3];x=[int]$r[4];vezes=[int]$r[5];total=[int]$r[6];preso=$r[7];erro=$r[8]} }
function Ok($n,$c,$r){ if(!$c){$script:ruim++;"RUIM ${n}: $($r|ConvertTo-Json -Compress)"} }
$aq=[S].GetMethod('Aquece',[Reflection.BindingFlags]'NonPublic,Static'); if($aq){[void]$aq.Invoke($null,$null)}
if($So){ "travado 1000 ms: linha em $((Roda 1000 0 2500).veio) ms"; "travado 50 ms: linha em $((Roda 50 0 1200).veio) ms" }
else{
 $r=Roda 1000 1100 2500; Ok 'ocupado: a linha aparece na hora, e so clica depois' ($r.veio -ge 0 -and $r.veio -lt 150 -and $r.clique -ge 1100 -and $r.fim -eq 'solta' -and !$r.erro) $r; $v=$r.veio
 $r=Roda 800 1500 300; Ok 'soltou cedo: espera e clica onde soltou' ($r.fim -eq 'solta' -and $r.cliques -eq 1 -and $r.clique -ge 1500 -and [math]::Abs($r.x+5750) -lt 12 -and !$r.erro) $r
 $r=Roda 50 -1 300; Ok 'a tela nunca libera: desiste sem clicar' ($r.fim -eq 'fora' -and $r.cliques -eq 0 -and $r.total -lt 6500) $r
 $r=Roda 50 50 300 $false; Ok 'clique parado na alca: nada' ($r.fim -eq 'fora' -and $r.cliques -eq 0 -and $r.veio -lt 0 -and ![Tst]::Pediu) $r
 if($ruim){exit 1}; "linha ok, aparece em $v ms com o Premiere travado por 1000" }
Get-ChildItem -LiteralPath $pasta -File | ForEach-Object { [IO.File]::Delete($_.FullName) }; [IO.Directory]::Delete($pasta)
