using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using System.Diagnostics;
class Start {
 [STAThread] static void Main(string[] args){
 try{
 string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"GemTable",Assembly.GetExecutingAssembly().ManifestModule.ModuleVersionId.ToString());
 if(!Directory.Exists(root)){
 string temp=root+".tmp"+Guid.NewGuid();
 Directory.CreateDirectory(temp);
 using(var zip=new ZipArchive(Assembly.GetExecutingAssembly().GetManifestResourceStream("payload")))zip.ExtractToDirectory(temp);
 Directory.Move(temp,root);}
 Process.Start(new ProcessStartInfo(Path.Combine(root,"Table.exe"),args.Length==1 && args[0]=="--test"?"--test":""){UseShellExecute=false,WorkingDirectory=root});
 }catch(Exception e){MessageBox.Show(e.Message);}
 }}
