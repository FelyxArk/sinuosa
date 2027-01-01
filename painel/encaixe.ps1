# Encaixa a tela de curvas na coluna de keyframes do Effect Controls e mostra o botao de ligar/desligar. Vive enquanto a tela existir:
# se o Premiere recriar os paineis (abrir projeto, trocar de workspace), espera o Effect Controls voltar e encaixa de novo.
param([string]$Pasta=$env:TEMP,[string]$Projeto='-',[string]$Vinculo='',[string]$Idioma='')
$log=Join-Path $Pasta 'encaixe.log'
$mx=New-Object Threading.Mutex($false,'SinuosaEncaixe'); try{ if(-not $mx.WaitOne(20000)){exit} }catch [Threading.AbandonedMutexException]{}
Add-Type -ReferencedAssemblies System.Drawing,System.Windows.Forms @'
using System; using System.Text; using System.Drawing; using System.Drawing.Imaging; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Diagnostics; using System.Threading; using System.Drawing.Drawing2D; using F=System.Windows.Forms;
public class Bt : F.Form { public bool on,hot; public Bt(){FormBorderStyle=F.FormBorderStyle.None;ShowInTaskbar=false;StartPosition=F.FormStartPosition.Manual;AutoScaleMode=F.AutoScaleMode.None;DoubleBuffered=true;Text="Sinuosa botao";MinimumSize=new Size(1,1);new F.ToolTip().SetToolTip(this,"Sinuosa");}
protected override bool ShowWithoutActivation{get{return true;}} protected override F.CreateParams CreateParams{get{var c=base.CreateParams;c.ExStyle|=0x08000000|0x80|0x8;return c;}}
protected override void WndProc(ref F.Message m){if(m.Msg==0x21){m.Result=(IntPtr)3;return;}base.WndProc(ref m);}
protected override void OnMouseDown(F.MouseEventArgs e){if(e.Button==F.MouseButtons.Left){on=!on;Invalidate();}} protected override void OnMouseEnter(EventArgs e){hot=true;Invalidate();} protected override void OnMouseLeave(EventArgs e){hot=false;Invalidate();}
protected override void OnPaint(F.PaintEventArgs e){var g=e.Graphics;g.Clear(Color.FromArgb(29,29,29));g.SmoothingMode=SmoothingMode.AntiAlias;using(var p=new Pen(on?Color.FromArgb(64,150,243):hot?Color.FromArgb(208,208,208):Color.FromArgb(106,106,106),1.6f)){float w=Width,h=Height;g.DrawBezier(p,w*.2f,h*.76f,w*.62f,h*.76f,w*.38f,h*.24f,w*.8f,h*.24f);}} }
// Linha do Parent link: desenho por cima do Premiere, que os cliques atravessam.
public class Fio : F.Form { [StructLayout(LayoutKind.Sequential)] struct B { public byte o,f,a,m; } [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h); [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h,IntPtr d); [DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleDC(IntPtr d); [DllImport("gdi32.dll")] static extern bool DeleteDC(IntPtr d); [DllImport("gdi32.dll")] static extern IntPtr SelectObject(IntPtr d,IntPtr o); [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr o);
[DllImport("user32.dll")] static extern bool UpdateLayeredWindow(IntPtr h,IntPtr d,ref Point p,ref Size s,IntPtr o,ref Point q,int c,ref B b,int f); [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int t,uint f);
public Fio(){FormBorderStyle=F.FormBorderStyle.None;ShowInTaskbar=false;StartPosition=F.FormStartPosition.Manual;Text="Sinuosa linha";} protected override bool ShowWithoutActivation{get{return true;}}
// Camadas + transparente ao mouse + sem foco + fora da barra de tarefas + por cima.
protected override F.CreateParams CreateParams{get{var c=base.CreateParams;c.ExStyle|=0x80000|0x20|0x08000000|0x80|0x8;return c;}}
public static Bitmap Desenha(Point a,Point b,bool vale,float e,out Point canto){return Desenha(a,b,vale,e,"",int.MaxValue,out canto);}
// Com o nome do clipe que esta embaixo, ao lado do cursor (do outro lado se faltar tela a direita).
public static Bitmap Desenha(Point a,Point b,bool vale,float e,string nome,int fimX,out Point canto){int m=(int)(12*e);var cx=Rectangle.Empty;using(var fo=new Font("Segoe UI",12*e,GraphicsUnit.Pixel)){if(nome!=""){var t=F.TextRenderer.MeasureText(nome,fo);int lw=Math.Min(t.Width,(int)(320*e))+(int)(12*e),lh=t.Height+(int)(8*e),lx=b.X+(int)(16*e);if(lx+lw>fimX)lx=b.X-(int)(16*e)-lw;cx=new Rectangle(lx,b.Y+(int)(12*e),lw,lh);}
 int x0=Math.Min(a.X,b.X)-m,y0=Math.Min(a.Y,b.Y)-m,x1=Math.Max(a.X,b.X)+m,y1=Math.Max(a.Y,b.Y)+m;if(nome!=""){x0=Math.Min(x0,cx.Left-2);x1=Math.Max(x1,cx.Right+2);y1=Math.Max(y1,cx.Bottom+2);} canto=new Point(x0,y0);var q=new Bitmap(x1-x0,y1-y0,PixelFormat.Format32bppPArgb);
 using(var g=Graphics.FromImage(q)){g.SmoothingMode=SmoothingMode.AntiAlias;var p=new PointF(a.X-x0,a.Y-y0);var r=new PointF(b.X-x0,b.Y-y0);var cor=vale?Color.FromArgb(64,150,243):Color.FromArgb(150,150,150);float k=5*e;
 using(var s=new Pen(Color.FromArgb(150,0,0,0),4*e)){g.DrawLine(s,p,r);g.DrawEllipse(s,r.X-k,r.Y-k,2*k,2*k);} using(var l=new Pen(cor,1.8f*e)){g.DrawLine(l,p,r);using(var f=new SolidBrush(vale?cor:Color.FromArgb(200,29,29,29)))g.FillEllipse(f,r.X-k,r.Y-k,2*k,2*k);g.DrawEllipse(l,r.X-k,r.Y-k,2*k,2*k);}
 if(nome!=""){g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;cx.Offset(-x0,-y0);using(var f=new SolidBrush(Color.FromArgb(29,29,29)))g.FillRectangle(f,cx);using(var l=new Pen(cor))g.DrawRectangle(l,cx.X,cx.Y,cx.Width-1,cx.Height-1);using(var f=new SolidBrush(vale?Color.FromArgb(235,235,235):Color.FromArgb(170,170,170)))using(var sf=new StringFormat(StringFormatFlags.NoWrap){LineAlignment=StringAlignment.Center,Trimming=StringTrimming.EllipsisCharacter})g.DrawString(nome,fo,f,new RectangleF(cx.X+6*e,cx.Y,cx.Width-8*e,cx.Height),sf);}} return q;}}
public void Poe(Point a,Point b,bool vale,float e,string nome,int fimX){Point c;using(var q=Desenha(a,b,vale,e,nome,fimX,out c)){IntPtr t=GetDC(IntPtr.Zero),d=CreateCompatibleDC(t),o=q.GetHbitmap(Color.FromArgb(0)),v=SelectObject(d,o);var s=q.Size;var z=Point.Empty;var w=new B{a=255,m=1};try{UpdateLayeredWindow(Handle,t,ref c,ref s,d,ref z,0,ref w,2);}finally{SelectObject(d,v);DeleteObject(o);DeleteDC(d);ReleaseDC(IntPtr.Zero,t);}}SetWindowPos(Handle,(IntPtr)(-1),0,0,0,0,0x53);} }
// Quando a Sinuosa abre e fecha (Felix 31/12). A tecla so abre ou fecha com o Effect Controls a vista e ja em foco: vinda de outro painel,
// ela so leva ate ele. Com o foco em outro painel do Premiere, a Sinuosa fecha sozinha.
public class Regra { public bool on,perdoa; bool foco,via,alta=true; long trouxe,pede,fora,abriu; const int Espera=200,Segundo=3000;
void Abre(long t){on=true;abriu=t;perdoa=true;pede=0;fora=0;}
// Aberta pelo botao ou no meio de um gesto nosso que leva o foco para a timeline: outro painel em foco nao fecha, ate a pessoa clicar fora.
public void Botao(bool v,long t){if(v)Abre(t);else on=false;} public void Gesto(long t){perdoa=true;abriu=t;} public void Tecla(){alta=true;}
// O que decide se a tecla abre e o Effect Controls estar aparecendo na tela, e nao estar em foco (pedido do Felix, 31/12 e 01/01):
// aparecendo, um toque abre, venha de que painel vier; escondido atras de outra aba, o toque so traz o painel.
// k: estado da tecla. onde: 1 Effect Controls ou Sinuosa, 0 outro painel, -1 nao da para saber (menu, aviso, outro programa): fica como esta.
// vale: a tecla e para o Premiere. visto: o Effect Controls esta aparecendo. fora: a pessoa acabou de clicar fora dos dois.
// Devolve 0 nada, 1 abriu, 2 fechou, 3 fechou sozinha, 4 a tecla so leva ao painel.
public int Passo(long t,int k,bool vale,int onde,bool visto,bool clicou){
 // Vale se ele aparecia na volta anterior, antes da tecla: o Premiere tambem reage a ela e ja pode ter trazido o painel.
 bool toque=!alta&&(k&0x8001)!=0&&vale,antes=via,aqui=foco; alta=(k&0x8000)!=0; via=visto; if(onde>=0)foco=onde==1; int r=0;
 if(toque){ if(on&&(aqui||perdoa)){on=false;r=2;pede=trouxe=0;} else if(antes&&visto){Abre(t);r=1;trouxe=0;} else{ on=false; if(t<trouxe)pede=t+Segundo; trouxe=t+Segundo; r=4; } }
 // Segundo toque antes de o Premiere terminar de trazer o painel: abre assim que ele chegar.
 // Com o Premiere ocupado, ele pode levar segundos para trazer o painel. Um clique em outro lugar desiste.
 else if(clicou)pede=trouxe=0;
 else if(pede>0){if(visto){Abre(t);r=1;}else if(t>pede)pede=0;}
 if(clicou||onde==1&&t-abriu>400)perdoa=false;
 if(!on||visto&&(onde!=0||perdoa))fora=0; else if(fora==0)fora=t+1; else if(t-fora>=Espera){on=false;fora=0;r=3;}
 return r; } }
public static class S {
[DllImport("user32.dll")] static extern IntPtr GetMenu(IntPtr h); [DllImport("user32.dll")] static extern int GetMenuItemCount(IntPtr m); [DllImport("user32.dll")] static extern IntPtr GetSubMenu(IntPtr m,int p); [DllImport("user32.dll")] static extern uint GetMenuItemID(IntPtr m,int p); [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetMenuString(IntPtr m,uint i,StringBuilder s,int n,uint f);
// O numero do menu muda a cada abertura do Premiere: sempre procurar pelo nome.
// O Effect Controls e o menu Timelines em cada idioma do Premiere, com os nomes dos arquivos de traducao dele (26 e 27). Os ultimos da
// primeira lista sao variantes de outras versoes.
public static readonly string[] NOMES_PAINEL={"Effect Controls","Controles de efeitos","Controles de efectos","Options d'effet","Effekteinstellungen","Controllo effetti","エフェクトコントロール","효과 컨트롤","效果控件","Элементы управления эффектами","Controles de efeito","Controlli effetti"};
public static readonly string[] NOMES_TIMELINE={"Timelines","Linhas de tempo","Líneas de tiempo","Séquences","Schnittfenster","Timeline","タイムライン","타임라인","时间轴","Таймлайны"};
// Texto do menu sem a letra do Alt: "Linhas de &tempo", ou "(&T)" no fim em japones, coreano e chines.
public static string Limpo(string s){return System.Text.RegularExpressions.Regex.Replace(s,"\\s*\\(&.\\)","").Replace("&","").Replace('\u2019','\'').Replace('\u00A0',' ').Trim();}
[ThreadStatic] static string acel; public static uint Item(IntPtr m,string[] f){int n=GetMenuItemCount(m);for(int i=0;i<n;i++){var u=GetSubMenu(m,i);if(u!=IntPtr.Zero){uint r=Item(u,f);if(r!=0)return r;}else{var s=new StringBuilder(300);GetMenuString(m,(uint)i,s,300,0x400);var q=s.ToString().Split((char)9);if(Array.IndexOf(f,Limpo(q[0]))>=0){acel=q.Length>1?q[1]:"";return GetMenuItemID(m,i);}}}return 0;}
 public delegate bool P(IntPtr h, IntPtr l); public struct R { public int L,T,Rr,B; }
[StructLayout(LayoutKind.Sequential)] public struct G { public int cb,flags; public IntPtr a,f,c,m,s,k; public R r; }
[DllImport("user32.dll")] static extern bool EnumWindows(P p,IntPtr l);
[DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
[DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
[DllImport("user32.dll")] static extern bool IsWindowEnabled(IntPtr h);
[DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h,out R r);
[DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h,int i);
[DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h,int i,int v);
[DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int t,uint f);
[DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h,IntPtr dc,uint f);
// Espera o Premiere terminar de abrir o painel: ocupado, ele deixaria o foco em outro painel e a tela encaixaria no lugar errado.
[DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr h,uint m,IntPtr w,IntPtr l,uint f,uint t,out IntPtr r);
[DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint t,ref G g);
[DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
[DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,StringBuilder s,int n);
[DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int InternalGetWindowText(IntPtr h,StringBuilder s,int n);
static string C(IntPtr h){var s=new StringBuilder(200);GetClassName(h,s,200);return s.ToString();} static string T(IntPtr h){var s=new StringBuilder(300);InternalGetWindowText(h,s,300);return s.ToString();}
[DllImport("user32.dll")] static extern uint GetMenuState(IntPtr m,uint i,uint f); [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
[StructLayout(LayoutKind.Sequential)] struct U { public uint cb,t; } [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref U u);
static uint Parado(){var u=new U();u.cb=8;GetLastInputInfo(ref u);return (uint)Environment.TickCount-u.t;}
public static IntPtr main,win,ec; public static string vinculo="",pede="",solta=""; public static List<string> log=new List<string>();
// "Adobe Premiere - projeto" no 26 e no 27; "Adobe Premiere Pro 2025 - projeto" no 25.
public static bool Principal(string t){return System.Text.RegularExpressions.Regex.IsMatch(t,"^Adobe Premiere( Pro)?( 20\\d\\d)? - ");}
public static void Find(uint pid){ EnumWindows((h,l)=>{uint p;GetWindowThreadProcessId(h,out p);if(p!=pid)return true;var t=T(h);if(Principal(t))main=h;if(t=="Sinuosa"&&C(h).StartsWith("PLUGPLUG_UI"))win=h;return true;},IntPtr.Zero); }
// Aberto em algum lugar do workspace (marcado no menu Window), mesmo atras de outra aba.
public static bool Aberto(){uint id=Item(GetMenu(main),NOMES_PAINEL);return id!=0&&(GetMenuState(GetMenu(main),id,0)&8)!=0;}
// O Premiere so atualiza essas marcas quando o menu Window abre; este aviso pede a atualizacao sem abrir nada.
static void Marcas(){IntPtr m=GetMenu(main),z;uint id=Item(m,NOMES_PAINEL);for(int i=0;id!=0&&i<GetMenuItemCount(m);i++){var u=GetSubMenu(m,i);if(u!=IntPtr.Zero&&GetMenuState(u,id,0)!=0xFFFFFFFF){SendMessageTimeout(main,0x117,u,(IntPtr)i,2,1000,out z);return;}}}
static bool Menu(){uint p;var g=new G();g.cb=Marshal.SizeOf(typeof(G));return GetGUIThreadInfo(GetWindowThreadProcessId(main,out p),ref g)&&(g.flags&0x1E)!=0;}
static long marcou; static bool Olha(){long t=Environment.TickCount;if(!Aberto()&&Math.Abs(t-marcou)>1000){marcou=t;Marcas();}return Aberto();}
public static void Janela(){uint p;GetWindowThreadProcessId(win,out p);main=IntPtr.Zero;Find(p);}
public static string Titulo(){return T(main).TrimEnd(' ','*');}
// Trazer o Effect Controls para a frente muda o foco dentro do Premiere: sem dialogo nem menu aberto, e com a pessoa parada se ela estiver nele.
public static bool Pronto(){return main!=IntPtr.Zero&&IsWindowEnabled(main)&&!IsIconic(main)&&Teste()&&!Menu()&&(!Mine()||(GetAsyncKeyState(1)&0x8000)==0&&Parado()>400)&&Olha();}
public static void Panel(uint lim){ uint id=Item(GetMenu(main),NOMES_PAINEL); if(id==0){ec=IntPtr.Zero;return;} IntPtr z; if(SendMessageTimeout(main,0x111,(IntPtr)(int)id,IntPtr.Zero,0,lim,out z)==IntPtr.Zero){ec=IntPtr.Zero;return;} Thread.Sleep(250); uint p;uint t=GetWindowThreadProcessId(main,out p);var g=new G();g.cb=Marshal.SizeOf(typeof(G));GetGUIThreadInfo(t,ref g); ec=T(g.f)=="DroverLord - TabPanel Window"?g.f:IntPtr.Zero; }
// Divisoria = coluna de 1 px diferente dos dois lados na maior parte da altura do painel.
public static int Divider(int w,int h,string save){return Divider(ec,w,h,save);} static int Divider(IntPtr ec,int w,int h,string save){ using(var b=new Bitmap(w,h)){ using(var g=Graphics.FromImage(b)){var dc=g.GetHdc();PrintWindow(ec,dc,2);g.ReleaseHdc(dc);} if(save!=null)b.Save(save);
 var d=b.LockBits(new Rectangle(0,0,w,h),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);var a=new byte[d.Stride*h];Marshal.Copy(d.Scan0,a,0,a.Length);b.UnlockBits(d);
 int best=-1,bn=0; for(int x=60;x<w-60;x++){int n=0,tot=0;for(int y=h/8;y<h*7/8;y+=2){int q=y*d.Stride+x*4;tot++;if(Df(a,q,q-4)>8&&Df(a,q,q+4)>8)n++;} if(best<0&&n*5>tot*3){bn=n;best=x;} else if(best>=0&&x==best+1&&n>bn){bn=n;best=x;}} hits=bn; return best; } }
[DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
// Fora do projeto permitido a tela e o botao somem.
public static string projeto="-";
// Avisa a tela quando a pessoa esta em outro programa e o Premiere esta sem dialogo aberto.
static bool Teste(){if(projeto=="*")return true;var s=new StringBuilder(600);InternalGetWindowText(main,s,600);return s.ToString().Contains("\\"+(projeto.EndsWith(".prproj")?projeto.Substring(0,projeto.Length-7):projeto));}
static bool Mine(){uint a,b;GetWindowThreadProcessId(GetForegroundWindow(),out a);GetWindowThreadProcessId(main,out b);return a==b;}
static bool Line(int x,int top,int h){ using(var b=new Bitmap(3,h)){using(var g=Graphics.FromImage(b))g.CopyFromScreen(x-1,top,0,0,b.Size); int n=0,tot=0; for(int y=h/8;y<h*7/8;y+=4){var c=b.GetPixel(1,y);var l=b.GetPixel(0,y);tot++; if(Math.Abs(c.R-l.R)+Math.Abs(c.G-l.G)+Math.Abs(c.B-l.B)>8)n++;} return n*2>tot; } }
public static int hits; static int Df(byte[] a,int p,int q){return Math.Abs(a[p]-a[q])+Math.Abs(a[p+1]-a[q+1])+Math.Abs(a[p+2]-a[q+2]);}
// Sem esperar pela resposta da janela (0x4000): com o Premiere ocupado, a chamada comum ficaria presa.
public static void Ve(bool v){SetWindowPos(win,IntPtr.Zero,0,0,0,0,(uint)(0x4017|(v?0x40:0x80)));} public static bool Viva(){return IsWindow(win);}
// Aberta junto com o Premiere, a janela nasce escondida e o CEP nunca mostra o conteudo dela: sem isto fica uma janela vazia.
delegate bool Fi(IntPtr h,IntPtr l); [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h,Fi f,IntPtr l); [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h,int c); [DllImport("user32.dll",EntryPoint="GetAncestor")] static extern IntPtr Acima(IntPtr h,uint f);
static void Conteudo(){EnumChildWindows(win,(h,l)=>{if(Acima(h,1)==win&&(GetWindowLong(h,-16)&0x10000000)==0)ShowWindowAsync(h,8);return true;},IntPtr.Zero);}
public static void Strip(){ int s=GetWindowLong(win,-16); SetWindowLong(win,-16,s&~0x00C00000&~0x00080000&~0x00040000&~0x00800000); SetWindowLong(win,-20,GetWindowLong(win,-20)&~0x20301); }
[DllImport("user32.dll")] static extern short GetAsyncKeyState(int k); [DllImport("user32.dll")] static extern bool GetCursorPos(out Point p);
[DllImport("user32.dll")] static extern IntPtr WindowFromPoint(Point p); [DllImport("user32.dll")] static extern uint GetDpiForWindow(IntPtr h);
// Depois de um clique no Effect Controls, le uma vez o que ficou selecionado e avisa a tela por selecao.json.
public static Func<Bitmap,int,double,string> Ler; public static string selecao=""; static int lidas=0; static long lidoMs=0;
static void Selecao(int div){ try{ R r;GetWindowRect(ec,out r);int w=r.Rr-r.L,h=r.B-r.T; if(w<200||h<80)return; var t=Stopwatch.StartNew(); using(var b=new Bitmap(w,h)){ using(var g=Graphics.FromImage(b)){var dc=g.GetHdc();PrintWindow(ec,dc,2);g.ReleaseHdc(dc);} string s=Ler(b,div,GetDpiForWindow(ec)/96.0); System.IO.File.WriteAllText(selecao,"{\"id\":"+DateTime.UtcNow.Ticks/10000+",\"l\":"+s+"}"); } lidas++;lidoMs+=t.ElapsedMilliseconds; }catch(Exception e){log.Add("leitura: "+(e.InnerException??e).Message);} }
// Atalho: o mesmo do Effect Controls no Premiere (lido do menu Window). A regra esta na classe Regra.
[DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern short VkKeyScan(char c);
public static int vk,mods; static string lida=null; static Regra regra=new Regra();
// Shift, Page Up, Page Down, End e Home como o Premiere os escreve em cada idioma.
static readonly string[] SH={"shift","may\u00FAs","maj","umschalt","maiusc"};
static readonly string[][] NAV={new[]{"page up","re p\u00E1g","pg pr\u00E9c","bild-auf","pagsu"},new[]{"page down","av p\u00E1g","pg suiv","bild-ab","pagina gi\u00F9"},new[]{"end","fim","fin","ende","fine","\u7D42\u4E86","\uB05D","\u7ED3\u675F","\u043A\u043E\u043D\u0435\u0446"},new[]{"home","inicial","p\u00E1gina inicial","inicio","accueil","origine","pos1","startseite","inizio","\u30DB\u30FC\u30E0","\uD648","\u4E3B\u9875","\u0433\u043B\u0430\u0432\u043D\u0430\u044F"}};
public static void Tecla(string t){vk=mods=0;var a=t.Split('+');for(int i=0;i<a.Length;i++){string k=a[i].Trim().ToLowerInvariant();int n;if(i<a.Length-1){if(k=="ctrl"||k=="strg")mods|=1;else if(Array.IndexOf(SH,k)>=0)mods|=2;else if(k=="alt"||k=="alt-taste")mods|=4;else{mods=0;return;}}
 else if(k.Length==1&&(k[0]>='0'&&k[0]<='9'||k[0]>='a'&&k[0]<='z'))vk=char.ToUpperInvariant(k[0]);else if(k.Length==1){short v=VkKeyScan(k[0]);vk=v==-1||(v>>8)!=0?0:v&0xFF;}else if(k[0]=='f'&&int.TryParse(k.Substring(1),out n)&&n>0&&n<25)vk=0x6F+n;else for(n=0;n<4;n++)if(Array.IndexOf(NAV[n],k)>=0)vk=0x21+n;}}
// Menu ilegivel por um instante (Premiere ocupado): continua valendo a tecla de antes.
static void LeTecla(){acel="";if(Item(GetMenu(main),NOMES_PAINEL)==0)return;if(acel!=lida){lida=acel;Tecla(acel==""?" ":acel);if(acel.Trim()=="")vk=0;regra.Tecla();log.Add("atalho "+(vk==0?"nenhum":acel));}}
// Avisa a tela quando o botao do mouse desce e sobe no Premiere: e assim que ela sabe que um arrasto de valor acabou.
static bool preso=false; static void Mouse(){try{System.IO.File.WriteAllText(System.IO.Path.Combine(System.IO.Path.GetDirectoryName(pede),"mouse.txt"),preso?"1":"0");}catch(Exception){}}
static bool Tem(int k){return (GetAsyncKeyState(k)&0x8000)!=0;}
// De que painel e esta janela: 1 o Effect Controls (ou um campo dele), 0 outro painel, -1 nenhum.
public static int Painel(IntPtr f){for(int i=0;f!=IntPtr.Zero&&f!=main&&i<24;i++,f=Acima(f,1)){if(f==ec)return 1;if(T(f)=="DroverLord - TabPanel Window")return 0;}return -1;}
static int Onde(){var w=GetForegroundWindow();if(w!=IntPtr.Zero&&(w==win||Acima(w,1)==win))return 1;if(w==IntPtr.Zero||!Mine())return -1;if(w!=main&&C(w).StartsWith("PLUGPLUG_UI"))return 0;return Painel(FocoDe());}
// Letra ou numero pode ser alguem digitando um valor no painel: so vale com o foco no proprio painel ou na Sinuosa.
public static string registro=""; static bool apertado,focar; static long levou=0,volta=0;
static void Escreve(string s){try{System.IO.File.AppendAllText(registro,DateTime.Now.ToString("HH:mm:ss")+" "+s+"\r\n",Encoding.Unicode);}catch(Exception){}}
// Leva o foco ao Effect Controls, como o item do menu Window.
static void Foca(){IntPtr z;uint id=Item(GetMenu(main),NOMES_PAINEL);if(id!=0&&IsWindowEnabled(main)&&!Menu())SendMessageTimeout(main,0x111,(IntPtr)(int)id,IntPtr.Zero,2,600,out z);}
static void Atalho(Bt bt,long t){ bool dn=Tem(1),novo=dn&&!apertado; apertado=dn; int onde=Onde();
 if(bt.on!=regra.on){regra.Botao(bt.on,t);focar=bt.on&&onde!=1;Escreve("botao: "+(bt.on?"abre":"fecha"));} if(focar&&!dn){focar=false;Foca();}
 bool clicou=false; if(novo){Point m;GetCursorPos(out m);var h=WindowFromPoint(m);clicou=Painel(h)!=1&&h!=bt.Handle&&h!=win&&Acima(h,2)!=win;}
 bool vale=Mine()&&IsWindowEnabled(main)&&!Menu()&&Tem(0x11)==((mods&1)!=0)&&Tem(0x10)==((mods&2)!=0)&&Tem(0x12)==((mods&4)!=0);
 if(vale&&vk>=0x30&&vk<0x70&&onde==1&&GetForegroundWindow()==main&&FocoDe()!=ec)vale=false;
 bool vis0=IsWindowVisible(ec); int r=regra.Passo(t,vk==0?0:GetAsyncKeyState(vk),vale,onde,vis0,clicou);
 if(r!=0)Escreve(r==1?lida+": abre":r==2?lida+": fecha":r==3?"fecha sozinha: "+(onde==0?"outro painel em foco":"Effect Controls escondido"):lida+": so leva ao Effect Controls"+(regra.on?" (ja aberta)":""));
 // Para saber, num relato de F1 perdido, se o Premiere demorou a trazer o painel ou se nem trouxe.
 if(r==4)levou=t; else if(levou>0){long d=t-levou; if(onde==1){if(d>300)Escreve("o Effect Controls chegou em "+d+" ms");levou=0;} else if(clicou||r!=0)levou=0; else if(d>3000){Escreve("o Effect Controls nao chegou em 3 s: foco "+onde+(vis0?"":", painel escondido"));levou=0;}}
 // Fechou pela tecla: o foco fica no Effect Controls, e nao no painel que o Premiere escolher.
 if(r==2)volta=t+600; if(volta>0){if(clicou||r==1||r==4||t>volta)volta=0;else if(onde==0&&GetForegroundWindow()==main){volta=0;Escreve("ao fechar, o foco foi para outro painel: devolvido");Foca();}}
 if(bt.on!=regra.on){bt.on=regra.on;bt.Invalidate();} }
public static void Follow(){ regra=new Regra(); lida=null; focar=false; bool ligado=false; if(vinculo!=""){preso=false;Mouse();} bool baixo=false,nosso=false,pronta=false; long ler=0; var bt=new Bt(); bt.on=false; var hb=bt.Handle; bool bs=false; var sw=Stopwatch.StartNew(); R last=new R(); int div=-1; bool shown=false; long next=0; bool area=true; long tick=0; double lineMs=0; int lines=0; double cpu0=Process.GetCurrentProcess().TotalProcessorTime.TotalMilliseconds; int moves=0,scans=0; long scanMs=0;
 long tc=0; while(IsWindow(ec)&&IsWindow(win)){ F.Application.DoEvents(); if(sw.ElapsedMilliseconds>=tc){tc=sw.ElapsedMilliseconds+5000;LeTecla();} Atalho(bt,sw.ElapsedMilliseconds); if(vinculo!=""&&System.IO.File.Exists(pede)){Linha();baixo=false;nosso=false;apertado=Tem(1);regra.Gesto(sw.ElapsedMilliseconds);} if(bt.on!=ligado){ligado=bt.on;if(ligado){ler=sw.ElapsedMilliseconds+200;next=Math.Max(1,sw.ElapsedMilliseconds);}} bool dn=(GetAsyncKeyState(1)&0x8000)!=0; if(vinculo!=""&&dn!=preso&&(!dn||Mine())){preso=dn;Mouse();} if(dn&&!baixo){Point m;GetCursorPos(out m);nosso=shown&&WindowFromPoint(m)==ec;} if(baixo&&!dn&&nosso){ler=sw.ElapsedMilliseconds+130;nosso=false;} baixo=dn; if(ler>0&&sw.ElapsedMilliseconds>=ler&&!dn){ler=0;if(Teste())Selecao(div);} if(!pronta&&!dn&&sw.ElapsedMilliseconds>2500){pronta=true;if(vinculo!="")Aquece();try{Ler(null,0,1);}catch(Exception e){log.Add("leitura: "+(e.InnerException??e).Message);}} bool vis=IsWindowVisible(ec)&&!IsIconic(main)&&Teste(); R r;GetWindowRect(ec,out r); bool ch=r.L!=last.L||r.T!=last.T||r.Rr!=last.Rr||r.B!=last.B;
  bool bv=vis&&Mine()&&r.Rr-r.L>360; if(bv!=bs||(bv&&ch)){SetWindowPos(hb,(IntPtr)(-1),r.Rr-138,r.B-31,22,22,(uint)(0x10|(bv?0x40:0x80)));bs=bv;}
  if((vis&&area&&bt.on)!=shown){vis=vis&&area&&bt.on;if(vis)Conteudo();SetWindowPos(win,IntPtr.Zero,0,0,0,0,(uint)(0x17|(vis?0x40:0x80)));shown=vis;vis=IsWindowVisible(ec)&&!IsIconic(main)&&Teste();}
  if(!ch&&vis&&sw.ElapsedMilliseconds>=tick&&GetForegroundWindow()!=IntPtr.Zero&&Mine()){ tick=sw.ElapsedMilliseconds+250; var q=Stopwatch.StartNew(); bool okl=!bt.on||area&&Line(r.L+div,r.T,r.B-r.T); lineMs+=q.ElapsedTicks*1000.0/Stopwatch.Frequency; lines++; if(!okl)next=sw.ElapsedMilliseconds; }
  if(vis&&(ch||(next>0&&sw.ElapsedMilliseconds>=next))){ int w=r.Rr-r.L,h=r.B-r.T; if(w>200&&h>120){ var t=Stopwatch.StartNew(); int nd=Divider(w,h,null); scanMs+=t.ElapsedMilliseconds; scans++; area=nd>0; last=r; next=0; bool first=ch;
    if((nd!=div||ch)&&nd>0){div=nd;last=r;SetWindowPos(win,IntPtr.Zero,r.L+div+1,r.T+9,w-div-5,h-9-40,0x434);moves++;log.Add(sw.ElapsedMilliseconds+" ms: area "+(r.L+div)+","+(r.T+22)+" "+(w-div-4)+"x"+(h-62)+" divisoria "+div);} } }
  Thread.Sleep(15); } bt.Close();
 log.Add("selecoes lidas "+lidas+", media "+(lidas>0?lidoMs/lidas:0)+" ms"); log.Add("movimentos "+moves+", leituras "+scans+", media "+(scans>0?scanMs/scans:0)+" ms, CPU "+Math.Round((Process.GetCurrentProcess().TotalProcessorTime.TotalMilliseconds-cpu0)/sw.ElapsedMilliseconds*100,1)+"% de 1 nucleo; linha "+lines+"x "+Math.Round(lines>0?lineMs/lines:0,1)+" ms"); }
// A timeline aberta: item marcado em Window > Timelines. O comando dele so leva o foco para ela, e o foco diz qual e a janela.
// Procura so dentro do menu Window, que e o que tem o Effect Controls: o nome do submenu e comum em alguns idiomas.
public static IntPtr MenuJanela(IntPtr m){for(int i=0;i<GetMenuItemCount(m);i++){var u=GetSubMenu(m,i);if(u!=IntPtr.Zero&&Item(u,NOMES_PAINEL)!=0)return u;}return IntPtr.Zero;}
public static uint Marcada(IntPtr m,bool on){for(int i=0;i<GetMenuItemCount(m);i++){var s=new StringBuilder(300);GetMenuString(m,(uint)i,s,300,0x400);var u=GetSubMenu(m,i);if(u!=IntPtr.Zero){uint r=Marcada(u,Array.IndexOf(NOMES_TIMELINE,Limpo(s.ToString()))>=0);if(r!=0)return r;}else if(on&&(GetMenuState(m,(uint)i,0x400)&8)!=0)return GetMenuItemID(m,i);}return 0;}
static bool NoVinculo(){if(vinculo=="")return false;if(vinculo=="*")return Teste();var s=new StringBuilder(600);InternalGetWindowText(main,s,600);return s.ToString().TrimEnd(' ','*').EndsWith("\\"+(vinculo.EndsWith(".prproj")?vinculo.Substring(0,vinculo.Length-7):vinculo));}
static IntPtr FocoDe(){uint p;var g=new G();g.cb=Marshal.SizeOf(typeof(G));return GetGUIThreadInfo(GetWindowThreadProcessId(main,out p),ref g)?g.f:IntPtr.Zero;}
// Vale soltar so na parte dos clipes: nunca nos botoes das trilhas, na regua ou em outro painel.
public static bool Vale(Point p,R r,int div,double e){return div>0&&p.X>r.L+div+2&&p.X<r.Rr-26*e&&p.Y>r.T+68*e&&p.Y<r.B-26*e;}
static void Responde(string id,string r,int n){try{System.IO.File.WriteAllText(solta+".tmp","{\"id\":"+id+",\"r\":\""+r+"\",\"n\":"+n+"}");System.IO.File.Delete(solta);System.IO.File.Move(solta+".tmp",solta);}catch(Exception e){log.Add("linha: "+e.Message);}}
static int Longe(Point a,Point b){return Math.Max(Math.Abs(a.X-b.X),Math.Abs(a.Y-b.Y));}
static void Clica(IntPtr tl,R r,Point p){var l=(IntPtr)(((p.Y-r.T)<<16)|((p.X-r.L)&0xFFFF));PostMessage(tl,0x200,IntPtr.Zero,l);PostMessage(tl,0x201,(IntPtr)1,l);PostMessage(tl,0x202,IntPtr.Zero,l);}
// Enquanto a pessoa arrasta, cada parada em cima dos clipes vira um clique so na janela da timeline: o proprio Premiere marca o clipe,
// e a tela responde (linha.txt.ok: id|n|estado|nome) se ele serve de pai. Estados: 0 nao serve, 1 serve, 2 parar, 3 clicar de novo,
// 4 ja pode clicar. A linha aparece na hora: achar a timeline depende do Premiere, que pode estar ocupado, e por isso corre noutra linha de execucao.
// Antes do 4 nenhum clique sai daqui. Se a pessoa soltar antes disso, o ponto fica guardado e a linha espera ali.
class Preparo{ public volatile bool fim,acabou; public volatile int tl; public R r; public int div=-1; public bool falta;
 public void Corre(){try{IntPtr z,f0=FocoDe();Marcas();if(fim)return;uint m=Marcada(MenuJanela(GetMenu(main)),false);if(m==0||fim)return;SendMessageTimeout(main,0x111,(IntPtr)(int)m,IntPtr.Zero,2,1500,out z);
  // O foco ja estava la, ou acabou de chegar: antes disso ele ainda aponta para o painel de antes.
  for(var q=Stopwatch.StartNew();!fim;Thread.Sleep(8)){var h=FocoDe();if(h!=IntPtr.Zero&&h!=ec&&(h!=f0||q.ElapsedMilliseconds>200)&&T(h)=="DroverLord - TabPanel Window"){R x;GetWindowRect(h,out x);div=Divider(h,x.Rr-x.L,x.B-x.T,null);r=x;falta=div<=0;tl=(int)h;return;}}
 }catch(Exception){}finally{acabou=true;}} }
// A primeira linha da sessao nao pode esperar o .NET carregar as letras e o desenho.
static void Aquece(){try{Point c;using(var f=new Fio()){var h=f.Handle;using(Fio.Desenha(new Point(0,0),new Point(60,60),true,1,"Aa",9999,out c)){}}}catch(Exception){}}
static void Linha(){ string t;try{t=System.IO.File.ReadAllText(pede);System.IO.File.Delete(pede);}catch(Exception){return;} var a=t.Split(' ');int x,y;if(a.Length!=3||!int.TryParse(a[1],out x)||!int.TryParse(a[2],out y))return; string id=a[0],ok=pede+".ok";foreach(char c in id)if(c<'0'||c>'9')return;
 if(!NoVinculo()||!Mine()||!Tem(1)){Responde(id,"fora",0);return;} try{System.IO.File.Delete(ok);}catch(Exception){} Responde(id,"passa",0);
 R w,tela;GetWindowRect(win,out w);GetWindowRect(main,out tela);var de=new Point(w.L+x,w.T+y);Point p,ante=de,uc=new Point(-9999,-9999);double e=GetDpiForWindow(main)/96.0;IntPtr tl=IntPtr.Zero;R r=new R();int div=-1,n=0;bool cancela=false,andou=false,bom=false,pode=false,solto=false,sumiu=true;string nome="",feito="";long parou=0,clicou=-1000,soltou=0,veio=-1,pronta1=-1;Point ps=de;
 var q=Stopwatch.StartNew();long pediu=0;try{pediu=(long)(DateTime.UtcNow-new DateTime(1970,1,1)).TotalMilliseconds-long.Parse(id);}catch(Exception){} var pr=new Preparo();bool foi=false;
 try{using(var f=new Fio()){ var hf=f.Handle; while(true){ bool baixo=!solto&&Tem(1);if(solto)p=ps;else GetCursorPos(out p);long ms=q.ElapsedMilliseconds; if(solto&&Tem(1)||Tem(0x1B)||Tem(2)||!IsWindow(win)||ms>60000)cancela=true; if(!andou)andou=Longe(p,de)>6*e; if(Longe(p,ante)>2){ante=p;parou=ms;}
  // So mexe no foco do Premiere quando a pessoa puxa de verdade: um clique parado na alca nao pode tirar o foco do Effect Controls.
  if(!foi&&Longe(p,de)>2*e){foi=true;new Thread(pr.Corre){IsBackground=true}.Start();} if(tl==IntPtr.Zero&&pr.tl!=0){tl=(IntPtr)pr.tl;r=pr.r;div=pr.div;if(pr.falta)log.Add("linha: nao achei onde comecam os clipes");} if(pronta1<0&&pode&&tl!=IntPtr.Zero)pronta1=ms;
  bool v=tl!=IntPtr.Zero&&Vale(p,r,div,e)&&WindowFromPoint(p)==tl&&Mine()&&NoVinculo(),livre=!Tem(0x10)&&!Tem(0x11)&&!Tem(0x12);
  if(System.IO.File.Exists(ok)){try{var k=System.IO.File.ReadAllText(ok).Split(new[]{'|'},4);System.IO.File.Delete(ok);if(k.Length==4&&k[0]==id){if(k[2]=="2")return;if(k[2]=="4")pode=true;else if(k[1]==n.ToString()){bom=k[2]=="1";nome=k[3];}}}catch(Exception){}}
  // Soltou antes de dar para clicar: guarda o ponto e espera ali, em vez de perder o gesto.
  if(!cancela&&!baixo&&andou&&!(pode&&tl!=IntPtr.Zero)&&!(pr.acabou&&pr.tl==0)&&(!solto||ms-soltou<5000)){if(!solto){solto=true;soltou=ms;ps=p;}}
  else if(cancela||!baixo){f.Hide();SetWindowPos(hf,IntPtr.Zero,0,0,0,0,0x97);F.Application.DoEvents(); if(cancela||!v||!andou||!pode){Responde(id,cancela?"cancelou":"fora",n);return;}
   if(Longe(p,uc)>6){Clica(tl,r,p);n++;} Responde(id,"solta",n);
   while(q.ElapsedMilliseconds<ms+1200){Thread.Sleep(8);if(!System.IO.File.Exists(ok))continue;try{var k=System.IO.File.ReadAllText(ok).Split(new[]{'|'},4);System.IO.File.Delete(ok);if(k.Length==4&&k[0]==id&&k[1]==n.ToString()){if(k[2]=="3"&&Mine()&&WindowFromPoint(p)==tl)Clica(tl,r,p);return;}}catch(Exception){}} return; }
  if(!v){bom=false;nome="";uc=new Point(-9999,-9999);} else if(pode&&!solto&&andou&&livre&&Longe(p,uc)>6&&ms-clicou>90&&(ms-parou>60||ms-clicou>220)){Clica(tl,r,p);uc=p;clicou=ms;n++;Responde(id,"passa",n);}
  // So redesenha quando algo mudou.
  if(Longe(p,de)>2*e||!sumiu){string como=p.X+","+p.Y+","+bom+","+nome;if(como!=feito){feito=como;f.Poe(de,p,bom,(float)e,nome,tela.Rr);sumiu=false;if(veio<0)veio=ms;}} F.Application.DoEvents();Thread.Sleep(8); } }
 }finally{pr.fim=true;Escreve("linha: pegou em "+pediu+" ms, apareceu em "+(veio<0?"-":(pediu+veio).ToString())+", pronta para clicar em "+(pronta1<0?"-":(pediu+pronta1).ToString())+(solto?", soltou antes":""));} }
public static string Info(){R r;GetWindowRect(ec,out r);return "ec "+ec+" "+r.L+","+r.T+" "+(r.Rr-r.L)+"x"+(r.B-r.T)+" janela "+win;}
public static R Rect(){R r;GetWindowRect(ec,out r);return r;} }
'@
[S]::projeto=$Projeto; [S]::vinculo=$Vinculo; [S]::pede=Join-Path $Pasta 'linha.txt'; [S]::solta=Join-Path $Pasta 'linha.json'; Remove-Item ([S]::pede),([S]::pede+'.ok'),([S]::solta) -ErrorAction SilentlyContinue; [void][S]::SetProcessDPIAware()
# O leitor de texto so carrega depois de encaixar, para nao atrasar a abertura.
[S]::selecao=Join-Path $Pasta 'selecao.json'; $leitura=Join-Path $PSScriptRoot 'leitura.ps1'
[S]::Ler=[Func[Drawing.Bitmap,int,double,string]]{ param($b,$d,$s) if(-not $script:lido){ . $leitura $Idioma; $script:lido=$true }; if($b){ Read-Selecao $b $d $s }else{''} }
function Anota($t){ (Get-Date -Format 'HH:mm:ss')+' '+$t | Out-File $log -Append }
'' | Out-File $log; [S]::registro=$log
# Um Premiere anterior ainda fechando pode estar na lista: vale o que tem a janela da Sinuosa.
for($n=0;$n -lt 240 -and [S]::win -eq [IntPtr]::Zero;$n++){ foreach($q in @(Get-Process 'Adobe Premiere Pro' -ErrorAction SilentlyContinue)){ if([S]::win -eq [IntPtr]::Zero){ [S]::Find([uint32]$q.Id) } }; if([S]::win -eq [IntPtr]::Zero){ Start-Sleep -Milliseconds 250 } }
if([S]::win -eq [IntPtr]::Zero){ Anota 'nao achei a janela da Sinuosa'; exit }
# Escondida ate encaixar, para ela nao piscar no meio da tela.
[S]::Ve($false); $falhas=0; $antes=''; $desde=[Diagnostics.Stopwatch]::StartNew()
while([S]::Viva()){
  [S]::Janela()
  $agora="$([S]::main) $([S]::Titulo()) $([S]::Aberto())"; if($agora -ne $antes){ $antes=$agora; $falhas=0; $desde.Restart() }
  if($desde.ElapsedMilliseconds -gt $(if($falhas -lt 5){700}else{30000}) -and [S]::Pronto()){
    $t=[Diagnostics.Stopwatch]::StartNew(); [S]::Panel(8000)
    if([S]::ec -eq [IntPtr]::Zero){ $falhas++; Anota "nao achei o Effect Controls ($falhas)"; $desde.Restart(); Start-Sleep -Milliseconds (400*$falhas) }
    else {
      Anota "encaixada em $($t.ElapsedMilliseconds) ms: $([S]::Info())"; [S]::Strip()
      try{ [S]::Follow() }catch{ Anota "erro: $($_.Exception.Message)" }
      [S]::log | Select-Object -Last 8 | ForEach-Object { Anota $_ }; [S]::log.Clear()
      if([S]::Viva()){ Anota 'o painel sumiu; esperando ele voltar'; [S]::Ve($false) }; [S]::ec=[IntPtr]::Zero; $antes=''
    }
  }
  Start-Sleep -Milliseconds 300
}
Anota 'fim'; $mx.ReleaseMutex()
