using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Ksav;

static class Program
{
    [STAThread]
    static void Main()
    {
        // Two instances would overwrite each other's progress file.
        using var one = new Mutex(true, "Ksav.TypingTutor", out var first);
        ApplicationConfiguration.Initialize();
        if (!first) { MessageBox.Show("Ksav is already open.", "Ksav"); return; }
        Application.Run(new MainForm());
    }
}

sealed class MainForm : Form
{
    const string Origin = "https://ksav.invalid/";
    // KSAV_DATA overrides the data folder.
    static readonly string DataDir = Environment.GetEnvironmentVariable("KSAV_DATA")
        ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Ksav");
    static readonly string DataFile = Path.Combine(DataDir, "progress.json");
    readonly WebView2 web = new() { Dock = DockStyle.Fill };

    public MainForm()
    {
        Text = "Ksav";
        ClientSize = new Size(1180, 860);
        MinimumSize = new Size(760, 600);
        StartPosition = FormStartPosition.CenterScreen;
        Icon = new Icon(Resource("app.ico")!);
        var area = Screen.PrimaryScreen!.WorkingArea;
        if (Width > area.Width || Height > area.Height) WindowState = FormWindowState.Maximized;
        Controls.Add(web);
        Load += async (_, _) => await Start();
    }

    static Stream? Resource(string name) => Assembly.GetExecutingAssembly().GetManifestResourceStream(name);

    async Task Start()
    {
        try
        {
            Directory.CreateDirectory(DataDir);
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(DataDir, "WebView2"));
            await web.EnsureCoreWebView2Async(env);
        }
        catch (Exception ex)
        {
            MessageBox.Show("Ksav could not start. It needs the Microsoft Edge WebView2 Runtime, which is normally part of Windows 11.\n\n" + ex.Message, "Ksav", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
            return;
        }
        var core = web.CoreWebView2;
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.AreDefaultContextMenusEnabled = false;
        core.Settings.AreBrowserAcceleratorKeysEnabled = false;
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.IsZoomControlEnabled = false;
        core.Settings.IsGeneralAutofillEnabled = false;
        core.AddWebResourceRequestedFilter(Origin + "*", CoreWebView2WebResourceContext.All);
        core.WebResourceRequested += Serve;
        core.NavigationStarting += (_, e) => { if (!e.Uri.StartsWith(Origin)) e.Cancel = true; };
        core.NewWindowRequested += (_, e) => e.Handled = true;
        core.WebMessageReceived += OnMessage;
        core.Navigate(Origin + "index.html");
        web.Focus();
    }

    void Serve(object? sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        var name = new Uri(e.Request.Uri).AbsolutePath.TrimStart('/');
        var env = web.CoreWebView2.Environment;
        var body = Resource("ui/" + name);
        var type = Path.GetExtension(name) switch { ".html" => "text/html", ".css" => "text/css", ".js" => "text/javascript", ".svg" => "image/svg+xml", _ => "application/octet-stream" };
        e.Response = body is null
            ? env.CreateWebResourceResponse(null, 404, "Not Found", "")
            : env.CreateWebResourceResponse(body, 200, "OK", $"Content-Type: {type}; charset=utf-8");
    }

    void Send(object message) => web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(message));

    void OnMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (!e.Source.StartsWith(Origin)) return;
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson);
            var m = doc.RootElement;
            switch (m.GetProperty("cmd").GetString())
            {
                case "load": Send(new { cmd = "loaded", content = LoadProgress() }); break;
                case "save": SaveProgress(m.GetProperty("content").GetString()!); break;
                case "theme":
                    int dark = m.GetProperty("dark").GetBoolean() ? 1 : 0;
                    _ = DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int));
                    break;
                case "saveFile":
                    string name = m.GetProperty("name").GetString()!, content = m.GetProperty("content").GetString()!;
                    // A dialog opened inside the message handler would block the page.
                    BeginInvoke(() => SaveAs(name, content));
                    break;
                case "shortcut": AddShortcuts(); Send(new { cmd = "saved" }); break;
            }
        }
        catch (Exception ex) { Send(new { cmd = "error", content = ex.Message }); }
    }

    static string? LoadProgress()
    {
        foreach (var f in new[] { DataFile, DataFile + ".bak" })
        {
            if (!File.Exists(f)) continue;
            var text = File.ReadAllText(f);
            try { JsonDocument.Parse(text).Dispose(); return text; }
            catch (JsonException)
            {
                // Keep a damaged file instead of letting the next save replace it.
                File.Copy(f, f + ".damaged", true);
            }
        }
        return null;
    }

    static void SaveProgress(string json)
    {
        var tmp = DataFile + ".tmp";
        File.WriteAllText(tmp, json);
        if (File.Exists(DataFile)) File.Replace(tmp, DataFile, DataFile + ".bak");
        else File.Move(tmp, DataFile);
    }

    void SaveAs(string name, string content)
    {
        using var d = new SaveFileDialog { FileName = name, Filter = "Files (*" + Path.GetExtension(name) + ")|*" + Path.GetExtension(name) };
        if (d.ShowDialog(this) != DialogResult.OK) return;
        try { File.WriteAllText(d.FileName, content, new UTF8Encoding(name.EndsWith(".csv"))); Send(new { cmd = "saved" }); }
        catch (Exception ex) { Send(new { cmd = "error", content = ex.Message }); }
    }

    static void AddShortcuts()
    {
        var exe = Environment.ProcessPath!;
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell")!)!;
        foreach (var folder in new[] { Environment.SpecialFolder.DesktopDirectory, Environment.SpecialFolder.Programs })
        {
            var link = shell.CreateShortcut(Path.Combine(Environment.GetFolderPath(folder), "Ksav.lnk"));
            link.TargetPath = exe;
            link.WorkingDirectory = Path.GetDirectoryName(exe);
            link.Description = "Learn to type in English and Lashon Hakodesh";
            link.Save();
        }
    }

    [DllImport("dwmapi.dll")]
    static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);
}
