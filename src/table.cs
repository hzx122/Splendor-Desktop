using System;
using System.Diagnostics;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
using System.Threading.Tasks;
class Table:Form{
 WebView2 web=new WebView2(); Process child; bool full,test; Rectangle old;
 string root=AppDomain.CurrentDomain.BaseDirectory;
 string log=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"GemTable","check");
 [STAThread]static void Main(string[] args){
 Application.EnableVisualStyles();Application.Run(new Table(){test=args.Length>0});}
 void Toggle(){
 if(!full){old=Bounds;var screen=Screen.FromControl(this).Bounds;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=screen;}
 else {FormBorderStyle=FormBorderStyle.Sizable;Bounds=old;}
 full=!full;}
 protected override async void OnShown(EventArgs e){
 base.OnShown(e);
 try{
 Toggle();
 child=Process.Start(new ProcessStartInfo(Path.Combine(root,"runtime","python.exe"),"-B desk.py"){UseShellExecute=false,CreateNoWindow=true,WorkingDirectory=root,RedirectStandardInput=true,RedirectStandardOutput=true});
 int port=int.Parse(await child.StandardOutput.ReadLineAsync());
 string origin="http://127.0.0.1:"+port+"/";
 var opts=new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Path.GetDirectoryName(log),"profile"),opts);
 await web.EnsureCoreWebView2Async(env);
 var c=web.CoreWebView2;
 c.Settings.AreDefaultContextMenusEnabled=false;c.Settings.IsZoomControlEnabled=false;
 c.NavigationStarting+=(o,n)=>{if(!n.Uri.StartsWith(origin))n.Cancel=true;};
 c.NewWindowRequested+=(o,n)=>n.Handled=true;
 c.WebMessageReceived+=(o,m)=>{if(!m.Source.StartsWith(origin))return;string v=m.TryGetWebMessageAsString();if(v=="full"||(v=="esc"&&full))Toggle();if(v=="exit")Close();};
  string pref=Path.Combine(Path.GetDirectoryName(log),"music.txt");
 string pattern=@"^[0-3],(?:100|[1-9]?[0-9]),[01],[01]$";
 string saved=File.Exists(pref)?File.ReadAllText(pref):"";
 if(test||!System.Text.RegularExpressions.Regex.IsMatch(saved,pattern))saved="0,14,1,0";
 await c.AddScriptToExecuteOnDocumentCreatedAsync("window.testCount="+(test?Math.Max(2,Math.Min(4,Int32.Parse(Environment.GetEnvironmentVariable("GEM_TEST_N")??"2"))):2)+";window.deskPrefs=["+saved+"];window.musicTest="+(test?"true":"false")+";");
 c.WebMessageReceived+=(o,m)=>{if(test||!m.Source.StartsWith(origin))return;string v=m.TryGetWebMessageAsString();
 if(v.StartsWith("music:")&&System.Text.RegularExpressions.Regex.IsMatch(v.Substring(6),pattern))File.WriteAllText(pref,v.Substring(6));};
 string voice=Path.Combine(Path.GetDirectoryName(log),"narration.txt");
 string valid=@"^[0-2],(?:100|[1-9]?[0-9])$";
 string prefs=File.Exists(voice)?File.ReadAllText(voice):"";
 if(test||!System.Text.RegularExpressions.Regex.IsMatch(prefs,valid))prefs="1,48";
 await c.AddScriptToExecuteOnDocumentCreatedAsync("window.annPrefs=["+prefs+"];");
 c.WebMessageReceived+=(o,m)=>{if(test||!m.Source.StartsWith(origin))return;string v=m.TryGetWebMessageAsString();
 if(v.StartsWith("ann:")&&System.Text.RegularExpressions.Regex.IsMatch(v.Substring(4),valid))File.WriteAllText(voice,v.Substring(4));};
 c.Navigate(origin+"static/shared.html");
 if(test){
  for(int i=0;i<60;i++){await Task.Delay(130);if(await c.ExecuteScriptAsync("document.querySelectorAll('[data-count]').length")=="3")break;}
 using(var fs=File.Create(log+"-start.png"))await c.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,fs);
 await c.ExecuteScriptAsync("document.querySelectorAll('[data-count]')[window.testCount-2].click()");
 for(int i=0;i<60;i++){await Task.Delay(120);if(await c.ExecuteScriptAsync("document.querySelectorAll('.seat.now').length")=="1")break;}
 await Task.Delay(650);
await c.ExecuteScriptAsync("document.querySelector('[data-expand]')?.click()");
await Task.Delay(250);
 using(var fs=File.Create(log+".png"))await c.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,fs);
 File.WriteAllText(log+".txt",await c.ExecuteScriptAsync("document.body.innerText.slice(0,200)"));
 await c.ExecuteScriptAsync("window.beforeTurn=S.name;document.querySelector('.seat.now [data-action=take-gems]').click();for(let j=0;j<3;j++)document.querySelectorAll('[data-action=toggle-color]')[j].click();");await Task.Delay(120);File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("window.spoken"));await c.ExecuteScriptAsync("document.querySelector('[data-action=confirm-take3]').click()");
  for(int k=0;k<4;k++){
 if(k>0)await c.ExecuteScriptAsync("testPlayer.bar.querySelector('#next').click()");
 await Task.Delay(850);
 File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("[testPlayer.audio.currentTime,testPlayer.audio.duration,testPlayer.audio.error?.message]"));
 }
 File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("testPlayer.bar.querySelector('#toggle').click();testPlayer.bar.querySelector('#repeat').click();[testPlayer.audio.paused,testPlayer.audio.loop]"));
 File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("[window.spoken,S.name,views.length,samples?.duration,document.querySelectorAll('.roster article').length];"));
 await c.ExecuteScriptAsync("document.querySelector('.table [data-action=open-card]').click();");await Task.Delay(120);File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("window.spoken"));await c.ExecuteScriptAsync("document.querySelector('[data-action=reserve]').click()");
 await Task.Delay(500);
 File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("[window.spoken,S.name,views[1].game.you.reserved.length,document.querySelectorAll('.backcard').length]"));
 await c.ExecuteScriptAsync("window.originalGame=JSON.stringify(S.data.game);let testMe=S.data.game.you;testMe.bonuses={diamond:1,ruby:2,sapphire:1,onyx:1,emerald:0};testMe.tokens={diamond:1,ruby:1,sapphire:0,onyx:1,emerald:1,gold:1};testMe.reserved=Object.values(S.data.game.board).flat().slice(0,3);peek=true;render()");
 await Task.Delay(350);
 using(var fs=File.Create(log+"-price.png"))await c.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,fs);
 File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("[document.querySelectorAll('.table .quote-line').length,document.querySelectorAll('.mini-cards .priced').length,[...document.querySelectorAll('.quote-line,.shelf,.mini-cards')].filter(e=>e.scrollWidth>e.clientWidth+1).length,document.querySelector('.turn-pill').textContent]"));
 await c.ExecuteScriptAsync("S.data.game=JSON.parse(originalGame);peek=false;render()");
 Toggle();await Task.Delay(350);
 File.AppendAllText(log+".txt",await c.ExecuteScriptAsync("[window.beforeTurn,S.name,document.querySelectorAll('.card[data-source=board]').length,innerWidth,innerHeight]"));
 Close();}
 }catch(Exception ex){if(test)File.WriteAllText(log+".txt",ex.ToString());else MessageBox.Show(ex.Message);Close();}}
 protected override void OnFormClosed(FormClosedEventArgs e){if(child!=null&&!child.HasExited)child.StandardInput.Close();base.OnFormClosed(e);}
 public Table(){Text="璀璨宝石  ·  同屏牌桌 · 千问离线版";BackColor=Color.FromArgb(13,34,32);StartPosition=FormStartPosition.CenterScreen;Size=new Size(1200,780);MinimumSize=new Size(800,540);web.Dock=DockStyle.Fill;web.DefaultBackgroundColor=BackColor;Controls.Add(web);}
}
