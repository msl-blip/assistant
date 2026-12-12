# Mini serveur HTTP pour ouvrir le test vocal depuis la tablette (même Wi-Fi).
# Lancement : clic droit > Exécuter avec PowerShell, ou :
#   powershell -ExecutionPolicy Bypass -File serveur.ps1
param([int]$Port = 8000)

$racine = $PSScriptRoot
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript'; '.css'='text/css';
            '.json'='application/json'; '.png'='image/png'; '.svg'='image/svg+xml'; '.webmanifest'='application/manifest+json' }

$ips = Get-NetIPAddress -AddressFamily IPv4 |
       Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } |
       Select-Object -ExpandProperty IPAddress

$ecoute = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
$ecoute.Start()
Write-Host "Serveur lancé. Sur la tablette, ouvrir dans Chrome :" -ForegroundColor Green
$ips | ForEach-Object { Write-Host "   http://${_}:$Port/" -ForegroundColor Cyan }
Write-Host "Ctrl+C pour arrêter."

try {
  while ($true) {
    $client = $ecoute.AcceptTcpClient()
    try {
      $flux = $client.GetStream()
      $lecteur = [System.IO.StreamReader]::new($flux)
      $ligne = $lecteur.ReadLine()
      while (($h = $lecteur.ReadLine()) -ne $null -and $h -ne '') { }
      $chemin = if ($ligne -match '^GET (\S+)') { [uri]::UnescapeDataString(($matches[1] -split '\?')[0]) } else { '/' }
      if ($chemin -eq '/') { $chemin = '/index.html' }
      $fichier = [System.IO.Path]::GetFullPath((Join-Path $racine $chemin.TrimStart('/')))

      if ($fichier.StartsWith($racine) -and (Test-Path $fichier -PathType Leaf)) {
        $corps = [System.IO.File]::ReadAllBytes($fichier)
        $type = $types[[System.IO.Path]::GetExtension($fichier)]; if (-not $type) { $type = 'application/octet-stream' }
        $statut = '200 OK'
      } else {
        $corps = [System.Text.Encoding]::UTF8.GetBytes('Introuvable'); $type = 'text/plain; charset=utf-8'; $statut = '404 Not Found'
      }
      $entete = "HTTP/1.1 $statut`r`nContent-Type: $type`r`nContent-Length: $($corps.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
      $octets = [System.Text.Encoding]::ASCII.GetBytes($entete)
      $flux.Write($octets, 0, $octets.Length); $flux.Write($corps, 0, $corps.Length)
      Write-Host "$statut  $chemin"
    } catch { Write-Host "Erreur : $_" -ForegroundColor Red }
    finally { $client.Close() }
  }
} finally { $ecoute.Stop() }
