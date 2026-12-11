# Draws the app icon and the installer artwork.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot
$kaf = [string][char]0x05DB
$kesav = -join [char[]](0x05DB, 0x05EA, 0x05D1)
$navy = [Drawing.Color]::FromArgb(29, 79, 124); $deep = [Drawing.Color]::FromArgb(13, 40, 66)

function New-Canvas($w, $h) {
    $b = New-Object Drawing.Bitmap $w, $h, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'
    $b; $g
}
function New-RoundRect($x, $y, $w, $h, $r) {
    $p = New-Object Drawing.Drawing2D.GraphicsPath; $d = 2 * $r
    $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90); $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90); $p.CloseFigure(); , $p
}
$mid = New-Object Drawing.StringFormat; $mid.Alignment = 'Center'; $mid.LineAlignment = 'Center'
function Add-Text($g, $t, $font, $size, $style, $color, $x, $y, $w, $h) {
    $f = New-Object Drawing.Font $font, $size, $style, ([Drawing.GraphicsUnit]::Pixel)
    $g.DrawString($t, $f, (New-Object Drawing.SolidBrush $color), (New-Object Drawing.RectangleF $x, $y, $w, $h), $mid)
}
function New-IconImage($s) {
    $b, $g = New-Canvas $s $s; $m = [Math]::Max(0.5, $s * 0.03)
    $g.FillPath((New-Object Drawing.SolidBrush $navy), (New-RoundRect $m $m ($s - 2 * $m) ($s - 2 * $m) ($s * 0.21)))
    Add-Text $g $kaf 'Times New Roman' ($s * $(if ($s -le 32) { 0.74 } else { 0.7 })) 'Bold' ([Drawing.Color]::White) 0 (-$s * 0.025) $s $s
    $g.Dispose(); $b
}
# icon: plain bitmaps for small sizes, PNG for the large one
$sizes = 16, 20, 24, 32, 40, 48, 64, 256; $blobs = @()
foreach ($s in $sizes) {
    $b = New-IconImage $s; $ms = New-Object IO.MemoryStream
    if ($s -eq 256) { $b.Save($ms, [Drawing.Imaging.ImageFormat]::Png) }
    else {
        $w = New-Object IO.BinaryWriter $ms
        $w.Write([int]40); $w.Write([int]$s); $w.Write([int](2 * $s)); $w.Write([int16]1); $w.Write([int16]32); 1..6 | ForEach-Object { $w.Write([int]0) }
        for ($y = $s - 1; $y -ge 0; $y--) { for ($x = 0; $x -lt $s; $x++) { $w.Write($b.GetPixel($x, $y).ToArgb()) } }
        $w.Write((New-Object byte[] ([int]([Math]::Ceiling($s / 32) * 4 * $s)))); $w.Flush()
    }
    $blobs += , $ms.ToArray(); $b.Dispose()
}
$o = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $o
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count); $at = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $n = [byte]($sizes[$i] % 256); $w.Write($n); $w.Write($n); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$blobs[$i].Length); $w.Write([uint32]$at); $at += $blobs[$i].Length
}
foreach ($x in $blobs) { $w.Write([byte[]]$x) }
$w.Flush(); [IO.File]::WriteAllBytes("$root\src\app.ico", $o.ToArray())

function Save-Bmp($b, $path) {
    $c = New-Object Drawing.Bitmap $b.Width, $b.Height, ([Drawing.Imaging.PixelFormat]::Format24bppRgb); $g = [Drawing.Graphics]::FromImage($c)
    $g.Clear([Drawing.Color]::White); $g.DrawImage($b, 0, 0, $b.Width, $b.Height); $c.Save($path, [Drawing.Imaging.ImageFormat]::Bmp)
}
# welcome and finish panel, three times the base 164 x 314
$W = 492; $H = 942; $b, $g = New-Canvas $W $H
$g.FillRectangle((New-Object Drawing.Drawing2D.LinearGradientBrush ((New-Object Drawing.Point 0, 0), (New-Object Drawing.Point 0, $H), $navy, $deep)), 0, 0, $W, $H)
Add-Text $g $kesav 'Times New Roman' 150 'Bold' ([Drawing.Color]::White) 0 150 $W 190
Add-Text $g 'Ksav' 'Segoe UI' 62 'Regular' ([Drawing.Color]::FromArgb(235, 255, 255, 255)) 0 335 $W 90
$g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(224, 173, 77))), ($W / 2 - 40), 445, 80, 5)
# keyboard fading up from the bottom, with the Hebrew home row
$rows = @(0x05E7, 0x05E8, 0x05D0, 0x05D8, 0x05D5), @(0x05D3, 0x05D2, 0x05DB, 0x05E2, 0x05D9, 0x05D7), @(0x05E1, 0x05D1, 0x05D4, 0x05E0, 0x05DE)
for ($r = 0; $r -lt 3; $r++) {
    $n = $rows[$r].Count; $x0 = ($W - ($n * 78 - 10)) / 2
    for ($i = 0; $i -lt $n; $i++) {
        $hot = $rows[$r][$i] -in 0x05DB, 0x05D7 -and $r -eq 1; $x = $x0 + $i * 78; $y = 650 + $r * 78
        $g.FillPath((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb($(if ($hot) { 255 } else { 34 }), $(if ($hot) { 224, 173, 77 } else { 255, 255, 255 })[0], $(if ($hot) { 173 } else { 255 }), $(if ($hot) { 77 } else { 255 })))), (New-RoundRect $x $y 68 68 12))
        Add-Text $g ([string][char]$rows[$r][$i]) 'Segoe UI' 32 'Bold' $(if ($hot) { $deep } else { [Drawing.Color]::FromArgb(215, 255, 255, 255) }) $x $y 68 66
    }
}
Save-Bmp $b "$PSScriptRoot\side.bmp"
# header strip, three times the base 150 x 57
$b, $g = New-Canvas 450 171; $g.Clear([Drawing.Color]::White); $g.DrawImage((New-IconImage 256), 315, 30, 112, 112); Save-Bmp $b "$PSScriptRoot\header.bmp"
$b, $g = New-Canvas 450 171; $g.Clear([Drawing.Color]::White); $g.DrawImage((New-IconImage 256), 23, 30, 112, 112); Save-Bmp $b "$PSScriptRoot\header-rtl.bmp"
