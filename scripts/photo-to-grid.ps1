param(
  [string]$InputPath = "C:\Users\Paulo\Documents\Peeeweee\config\avatar.jpg",
  [string]$OutputPath = "C:\Users\Paulo\Documents\Peeeweee\config\portrait-grid.json",
  [int]$Cols = 36,
  [int]$Rows = 38
)

Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Bitmap]::new($InputPath)
$w = $src.Width
$h = $src.Height

# Tighter portrait crop focused on head, hair, sunglasses, and neck/shoulders
$cropX = [int]($w * 0.12)
$cropY = [int]($h * 0.16)
$cropW = [int]($w * 0.62)
$cropH = [int]($h * 0.72)

$grid = @()

for ($r = 0; $r -lt $Rows; $r++) {
  $line = ""
  for ($c = 0; $c -lt $Cols; $c++) {
    $sum = 0.0
    $count = 0
    for ($dy = 0; $dy -lt 3; $dy++) {
      for ($dx = 0; $dx -lt 3; $dx++) {
        $px = [int]($cropX + (($c + ($dx + 0.5) / 3.0) / $Cols) * $cropW)
        $py = [int]($cropY + (($r + ($dy + 0.5) / 3.0) / $Rows) * $cropH)
        if ($px -ge 0 -and $px -lt $w -and $py -ge 0 -and $py -lt $h) {
          $col = $src.GetPixel($px, $py)
          $lum = (0.299 * $col.R + 0.587 * $col.G + 0.114 * $col.B) / 255.0
          $sum += $lum
          $count++
        }
      }
    }
    $avg = if ($count -gt 0) { $sum / $count } else { 0.0 }

    # Clean head & shoulders silhouette mask (fades outer ceiling/railing to pure black)
    $u = ($c + 0.5) / $Cols
    $v = ($r + 0.5) / $Rows

    # Head oval centered around (0.47, 0.48)
    $hx = ($u - 0.47) / 0.37
    $hy = ($v - 0.48) / 0.42
    $hDist = [Math]::Sqrt($hx * $hx + $hy * $hy)

    # Neck/shoulder trapezoid at bottom
    $sx = ($u - 0.50) / 0.40
    $sy = ($v - 0.94) / 0.24
    $sDist = [Math]::Sqrt($sx * $sx + $sy * $sy)

    $dist = [Math]::Min($hDist, $sDist)

    $mask = 1.0
    if ($dist -gt 0.82) {
      $t = [Math]::Min(1.0, ($dist - 0.82) / 0.22)
      $mask = 1.0 - ($t * $t)
    }

    # Subtract ceiling background noise & boost portrait contrast
    $adj = ($avg - 0.14) / 0.86
    if ($adj -lt 0) { $adj = 0 }
    if ($adj -gt 1) { $adj = 1 }
    $adj = [Math]::Pow($adj, 0.88) * $mask

    # Keep subtle level-1 violet squares inside the head silhouette (hair & dark sunglasses)
    $lvl = [int][Math]::Floor($adj * 6.99)
    if ($lvl -eq 0 -and $hDist -lt 0.78 -and $avg -lt 0.20) {
      $lvl = 1
    }
    if ($lvl -lt 0) { $lvl = 0 }
    if ($lvl -gt 6) { $lvl = 6 }

    $line += "$lvl"
  }
  $grid += $line
}

$src.Dispose()

$payload = @{
  cols = $Cols
  rows = $Rows
  source = "config/avatar.jpg"
  grid = $grid
} | ConvertTo-Json -Depth 3

[System.IO.File]::WriteAllText($OutputPath, $payload, [System.Text.UTF8Encoding]::new($false))

# Print ASCII preview
$chars = " .:-=+*#"
foreach ($row in $grid) {
  $out = ""
  foreach ($ch in $row.ToCharArray()) {
    $idx = [int]"$ch"
    $out += $chars[$idx] + $chars[$idx]
  }
  Write-Output $out
}
