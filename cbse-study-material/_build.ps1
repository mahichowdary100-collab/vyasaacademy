# =====================================================================
# VYASA ACADEMY - CBSE STUDY MATERIAL GENERATOR
# Data-driven static pages for /cbse-study-material/.
#   Source of truth : cbse-study-material/study-data.json
#   Generates       : main, class, subject, chapter and resource pages,
#                     plus indexable-urls.txt and study-tree.txt
# To add real chapters later: replace chapterCount with a `chapters`
# array (slug, label, title) inside study-data.json, re-run this script.
# Run:  powershell -NoProfile -ExecutionPolicy Bypass -File .\_build.ps1
# All files are written as UTF-8 (no BOM).
# =====================================================================

param([switch]$ChapterResourcesOnly)

$ErrorActionPreference = 'Stop'

$smDir = $PSScriptRoot
$base  = Split-Path $PSScriptRoot -Parent

$data = Get-Content -LiteralPath (Join-Path $smDir 'study-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json

. (Join-Path $smDir 'class-8-curriculum.ps1')

$domain = 'https://www.vyasaacademy.in'
$nl = "`n"

function Set-ContentUtf8 {
  param([string]$Path, [string]$Value)
  [System.IO.File]::WriteAllText($Path, $Value, [System.Text.UTF8Encoding]::new($false))
}

function New-Ld($obj) {
  return ($obj | ConvertTo-Json -Depth 40 -Compress)
}

function Esc-Html([string]$s) {
  if ($null -eq $s) { return '' }
  return $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;')
}

function Esc-Attr([string]$s) {
  return (Esc-Html $s).Replace('"', '&quot;')
}

# ----- shared shell pieces (mirrors blog generator) -----

$navHtml = @'
<header class="navbar" id="navbar">
  <div class="container nav-container">
    <a href="/" class="logo"><i class="fas fa-graduation-cap"></i> Vyasa Academy</a>
    <nav class="nav-links" id="navLinks">
      <a href="/">Home</a>
      <a href="/#courses">Courses</a>
      <a href="/cbse-study-material/" class="active">Study Material</a>
      <a href="/blog/">Blog</a>
      <a href="/#contact">Contact</a>
    </nav>
    <button class="hamburger" id="hamburger" aria-label="Toggle navigation"><span></span><span></span><span></span></button>
  </div>
</header>
'@

$footerHtml = @'
<footer class="footer">
  <div class="container footer-content">
    <div class="footer-about">
      <h3><i class="fas fa-graduation-cap"></i> Vyasa Academy</h3>
      <p>Empowering students from Classes VI to XII with quality CBSE and ICSE tuition. Building foundations for a brighter tomorrow.</p>
    </div>
    <div class="footer-links">
      <h4>Quick Links</h4>
      <ul>
        <li><a href="/">Home</a></li>

        <li><a href="/#faculty">Faculty</a></li>
        <li><a href="/#courses">Courses</a></li>
        <li><a href="/cbse-study-material/">Study Material</a></li>
        <li><a href="/blog/">Blog</a></li>
        <li><a href="/#papers">Practice Papers</a></li>
        <li><a href="/#contact">Contact</a></li>
      </ul>
    </div>
    <div class="footer-links">
      <h4>Popular Searches</h4>
      <ul>
        <li><a href="/cbse-study-material/">CBSE Study Material</a></li>
        <li><a href="/best-tuition-centre-hulimavu/">Best Tuition Centre in Hulimavu</a></li>
        <li><a href="/cbse-tuition-hulimavu/">CBSE Tuition in Hulimavu</a></li>
        <li><a href="/maths-tuition-hulimavu/">Maths Tuition in Hulimavu</a></li>
        <li><a href="/science-tuition-hulimavu/">Science Tuition in Hulimavu</a></li>
        <li><a href="/class-10-tuition-hulimavu/">Class 10 Tuition Hulimavu</a></li>
        <li><a href="/class-12-tuition-hulimavu/">Class 12 Tuition Hulimavu</a></li>
        <li><a href="/tuition-centre-bangalore/">Best Tuition Centre in Bangalore</a></li>
      </ul>
    </div>
    <div class="footer-social">
      <h4>Follow Us</h4>
      <div class="social-icons">
        <a href="https://www.facebook.com/chennupatimahendra/photos/" target="_blank" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
        <a href="https://www.instagram.com/vyasaacademy_/" target="_blank" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
        <a href="https://www.linkedin.com/company/vyasa-academy/" target="_blank" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
        <a href="#" aria-label="YouTube"><i class="fab fa-youtube"></i></a>
        <a href="https://wa.me/919494901006" target="_blank" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
      </div>
    </div>
  </div>
  <div class="footer-bottom">
    <p>&copy; 2026 Vyasa Academy. All rights reserved.</p>
  </div>
</footer>
'@

function Get-NavHtmlFor([bool]$active) { return $navHtml }

function Build-Head([string]$title, [string]$desc, [string]$url, [bool]$index, $ldBlocks) {
  $titleHtml = Esc-Html $title
  $descHtml  = Esc-Html $desc
  $robots = ''
  if (-not $index) { $robots = "$nl  <meta name=""robots"" content=""noindex, nofollow"" />" }
  $s = "<!DOCTYPE html>$nl<html lang=""en"">$nl<head>$nl  <meta charset=""UTF-8"" />$nl  <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"" />"
  $s += "$nl<title>$titleHtml</title>$nl  <meta name=""description"" content=""$descHtml"" />$nl  <link rel=""canonical"" href=""$url"" />$robots"
  $s += "$nl  <meta property=""og:type"" content=""website"" />$nl  <meta property=""og:site_name"" content=""Vyasa Academy"" />$nl  <meta property=""og:title"" content=""$titleHtml"" />$nl  <meta property=""og:description"" content=""$descHtml"" />$nl  <meta property=""og:url"" content=""$url"" />$nl  <meta property=""og:image"" content=""$domain/images/classroom.png"" />$nl  <meta property=""og:locale"" content=""en_IN"" />"
  $s += "$nl  <meta name=""twitter:card"" content=""summary_large_image"" />$nl  <meta name=""twitter:title"" content=""$titleHtml"" />$nl  <meta name=""twitter:description"" content=""$descHtml"" />$nl  <meta name=""twitter:image"" content=""$domain/images/classroom.png"" />"
  $s += "$nl  <link rel=""stylesheet"" href=""/styles.css"" />$nl  <link rel=""preconnect"" href=""https://fonts.googleapis.com"" />$nl  <link href=""https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap"" rel=""stylesheet"" />$nl  <link rel=""stylesheet"" href=""https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"" />"
  foreach ($j in $ldBlocks) {
    $s += "$nl  <script type=""application/ld+json"">$nl$j$nl  </script>"
  }
  $s += "$nl</head>"
  return $s
}

function Get-SmCrumbs($items) {
  $inner = @()
  foreach ($it in $items) { $inner += "<a href=""$($it.url)"">$($it.name)</a>" }
  return "<nav class=""sm-crumbs"" aria-label=""Breadcrumb"">$($inner -join ' / ')</nav>"
}

function Get-BreadcrumbLd($items) {
  $list = @()
  $pos = 1
  foreach ($it in $items) {
    $list += @{ '@type' = 'ListItem'; 'position' = $pos; 'name' = $it.name; 'item' = $it.url }
    $pos++
  }
  return New-Ld @{ '@context' = 'https://schema.org'; '@type' = 'BreadcrumbList'; 'itemListElement' = $list }
}

function Get-ChapterList($subject) {
  $out = @()
  if ($subject.PSObject.Properties['chapters'] -and $subject.chapters.Count -gt 0) {
    foreach ($c in $subject.chapters) { $out += $c }
  } else {
    $n = [int]$subject.chapterCount
    for ($i = 1; $i -le $n; $i++) {
      $out += [pscustomobject]@{ slug = ('chapter-{0:D2}' -f $i); label = ('Chapter {0:D2}' -f $i); num = $i }
    }
  }
  return $out
}

function Get-RelatedHtml($related) {
  if (-not $related -or @($related).Count -eq 0) { return '' }
  $lis = @()
  foreach ($r in @($related)) {
    $lis += "<li><a href=""$($r.href)"">$($r.label)</a></li>"
  }
  return "<section class=""sm-related"">$nl  <h2>Related guides</h2>$nl  <ul>$nl    $($lis -join "$nl    ")$nl  </ul>$nl</section>"
}

function Get-ContentOverride([int]$classNum, [string]$subSlug, [string]$chSlug, [string]$resSlug) {
  $p = Join-Path $smDir "content\class-$classNum\$subSlug\$chSlug\$resSlug\index.html"
  if (Test-Path -LiteralPath $p) { return $p }
  return $null
}

$resourceList = $data.resources

if ($ChapterResourcesOnly) {
  Update-ChapterResourceCards
  return
}
$indexableUrls = @()
$treeLines = @()

function Add-TreeLine([int]$depth, [string]$text) {
  # simpler: collect indented lines
  $script:treeLines += (" " * ($depth * 2)) + $text
}

# ================= MAIN PAGE =================
# Auth header-widget scripts injected on every generated page.
$authScripts = '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>' +
  '<script src="/supabase-config.js"></script>' +
  '<script src="/supabase-auth.js"></script>' +
  '<script src="/supabase-nav.js" defer></script>'

$main = $data.main
$mainUrl = "$domain/cbse-study-material/"; $smRoot = "$domain/cbse-study-material"
push-location
$crumbMain = @(
  @{ name = 'Home'; url = "$domain/" },
  @{ name = 'CBSE Study Material'; url = $mainUrl }
)
$ldMain = @((Get-BreadcrumbLd $crumbMain))
$headMain = Build-Head $main.title $main.description $mainUrl $true $ldMain

$classCards = @()
foreach ($c in $data.classes) {
  $subLabels = @()
  foreach ($s in $c.subjects) { $subLabels += $s.label }
  $searchKey = "cbse class $($c.number) $($subLabels -join ' ') "
  $classSubtitle = $subLabels -join ' + '
  if ($c.academicYear) {
    $classSubtitle += " &middot; NCERT $($c.academicYear)"
    $searchKey += "$($c.academicYear) $($c.subjects.textbook -join ' ') $($c.subjects.chapters.label -join ' ')"
  }
  $classCardClass = "sm-card sm-class-card"
  $classMedia = "<span class=""sm-card-icon sm-class-num"">$($c.number)</span>"
  if ($c.PSObject.Properties['cover'] -and $c.cover) {
    $coverDir = Join-Path $smDir 'images/class-covers'
    if (-not (Test-Path -LiteralPath (Join-Path $coverDir $c.cover) -PathType Leaf)) {
      throw "Missing class artwork: $coverDir/$($c.cover)"
    }
    $classCardClass += " sm-chapter-card-has-img sm-chapter-card-has-cover"
    $coverUrl = Esc-Attr "/cbse-study-material/images/class-covers/$($c.cover)"
    $loading = if ($classCards.Count -lt 3) { '' } else { ' loading="lazy"' }
    $classMedia = "<img class=""sm-chapter-img"" src=""$coverUrl"" alt="""" width=""720"" height=""480"" decoding=""async""$loading />"
  }
  $classCards += "<a class=""$classCardClass"" href=""/cbse-study-material/class-$($c.number)/"" data-search=""$(Esc-Attr $searchKey)"">$nl" +
    "  $classMedia$nl" +
    "  <div class=""sm-card-body"">$nl    <h3>CBSE Class $($c.number)</h3>$nl    <p>$classSubtitle</p>$nl    <span class=""sm-card-go"">Explore <i class=""fas fa-arrow-right""></i></span>$nl  </div>$nl</a>"
}
$relatedMain = Get-RelatedHtml $main.related

# Board selector shared across both study-material landing pages.
$boardNavCbse = @'
<nav class="sm-boards" aria-label="Select curriculum board">
      <a class="sm-board is-active" href="/cbse-study-material/" aria-current="page">
        <span class="sm-board-abbr">CBSE</span>
        <span class="sm-board-text"><strong>CBSE Study Material</strong><small>Classes 6&ndash;12 &middot; NCERT</small></span>
      </a>
      <a class="sm-board" href="/icse-study-material/">
        <span class="sm-board-abbr">ICSE</span>
        <span class="sm-board-text"><strong>ICSE Study Material</strong><small>Classes 6&ndash;10 &middot; CISCE</small></span>
      </a>
    </nav>
'@

$mainBody = "<main class=""sm-page"">$nl  <div class=""container sm-container"">$nl    $(Get-SmCrumbs $crumbMain)$nl    $boardNavCbse$nl    <section class=""sm-hero"">$nl      <p class=""sm-eyebrow"">Vyasa Academy Study Material</p>$nl      <h1>CBSE Study Material - Classes 6 to 12</h1>$nl      <p>$($main.heroSub)</p>$nl      <div class=""sm-search"">$nl        <i class=""fas fa-search""></i>$nl        <input type=""text"" id=""smSearch"" placeholder=""Search by class, e.g. class 10..."" aria-label=""Search study material"" />$nl      </div>$nl    </section>$nl    <p class=""sm-empty"" id=""smEmpty"" hidden>No matching class found.</p>$nl    <div class=""sm-grid"" id=""smGrid"">$nl$($classCards -join "$nl$nl")$nl    </div>$nl    $relatedMain$nl  </div>$nl</main>"

$mainPage = "$headMain$nl<body>$nl$navHtml$nl$mainBody$nl$footerHtml$nl<script src=""/cbse-study-material/sm.js""></script>$nl$authScripts$nl<script src=""/chatbot/chatbot-loader.js"" defer></script>$nl</body>$nl</html>"
New-Item -ItemType Directory -Path (Join-Path $smDir '.') -Force | Out-Null
Set-ContentUtf8 -Path (Join-Path $smDir 'index.html') -Value $mainPage
Write-Host "Generated /cbse-study-material/index.html"
$indexableUrls += $mainUrl

Add-TreeLine 0 'CBSE Study Material'

# ================= CLASS / SUBJECT / CHAPTER / RESOURCE PAGES =================
foreach ($c in $data.classes) {
  Add-TreeLine 1 "Class $($c.number)"
  $classDir = Join-Path $smDir "class-$($c.number)"
  New-Item -ItemType Directory -Path $classDir -Force | Out-Null
  if ($c.academicYear) {
    $subjectIndex = @(foreach ($subject in $c.subjects) {
      @{
        slug = $subject.slug; label = $subject.label; textbook = $subject.textbook
        chapters = @($subject.chapters | Select-Object id, slug, label, number, part, textbookChapter)
      }
    })
    $indexJson = @{ academicYear = $c.academicYear; subjects = $subjectIndex } | ConvertTo-Json -Depth 10 -Compress
    $indexScript = '/* Generated from study-data.json by _build.ps1. */' + $nl +
      '(function (data) { if (typeof module === "object" && module.exports) module.exports = data; else window.VyasaClass8Curriculum = data; })(' +
      $indexJson + ');' + $nl
    Set-ContentUtf8 -Path (Join-Path $classDir 'curriculum-index.js') -Value $indexScript
  }
  $classUrl = "$smRoot/class-$($c.number)/"
  $crumbClass = @(
    @{ name = 'Home'; url = "$domain/" },
    @{ name = 'CBSE Study Material'; url = $mainUrl },
    @{ name = "Class $($c.number)"; url = $classUrl }
  )
  $headClass = Build-Head $c.title $c.description $classUrl $true @((Get-BreadcrumbLd $crumbClass))

  $subCards = @()
  foreach ($s in $c.subjects) {
    $chCnt = @(Get-ChapterList $s).Count
    $subjectCardClass = "sm-card sm-subject-card"
    $subjectMedia = "<span class=""sm-card-icon""><i class=""fas $($s.icon)""></i></span>"
    if ($s.PSObject.Properties['cover'] -and $s.cover) {
      $coverDir = Join-Path $classDir "images/$($s.slug)"
      if (-not (Test-Path -LiteralPath (Join-Path $coverDir $s.cover) -PathType Leaf)) {
        throw "Missing subject artwork: $coverDir/$($s.cover)"
      }
      $subjectCardClass += " sm-chapter-card-has-img sm-chapter-card-has-cover"
      $coverUrl = Esc-Attr "/cbse-study-material/class-$($c.number)/images/$($s.slug)/$($s.cover)"
      $subjectMedia = "<img class=""sm-chapter-img"" src=""$coverUrl"" alt="""" width=""720"" height=""480"" decoding=""async"" />"
    }
    $subCards += "<a class=""$subjectCardClass"" href=""/cbse-study-material/class-$($c.number)/$($s.slug)/"">$nl" +
      "  $subjectMedia$nl" +
      "  <div class=""sm-card-body"">$nl    <h3>$($s.label)</h3>$nl    <p>$chCnt chapters</p>$nl    <span class=""sm-card-go"">Open subject <i class=""fas fa-arrow-right""></i></span>$nl  </div>$nl</a>"
  }

  $pyqClassLinks = ''
  if ($c.number -eq 12) {
    $pyqClassLinks = "<p class=""sm-pyq-callout""><strong>Preparing for board exams?</strong> <a href=""/cbse-pyq-papers/?class=12#class12-papers"">Browse official Class 12 PYQ papers and marking scheme archives</a>.</p>"
  }

  $classBody = "<main class=""sm-page"">$nl  <div class=""container sm-container"">$nl    $(Get-SmCrumbs $crumbClass)$nl    <section class=""sm-hero sm-hero-slim"">$nl      <p class=""sm-eyebrow"">CBSE Study Material</p>$nl      <h1>CBSE Class $($c.number)</h1>$nl      <p>$($c.heroSub)</p>$nl    </section>$nl    $pyqClassLinks$nl    <div class=""sm-grid sm-grid-2"" id=""smGrid"">$nl$($subCards -join "$nl$nl")$nl    </div>$nl    <a class=""sm-back"" href=""/cbse-study-material/""><i class=""fas fa-arrow-left""></i> All classes</a>$nl  </div>$nl</main>"
  $classPage = "$headClass$nl<body>$nl$navHtml$nl$classBody$nl$footerHtml$nl<script src=""/cbse-study-material/sm.js""></script>$nl$authScripts$nl<script src=""/chatbot/chatbot-loader.js"" defer></script>$nl</body>$nl</html>"
  Set-ContentUtf8 -Path (Join-Path $classDir 'index.html') -Value $classPage
  Write-Host "Generated /cbse-study-material/class-$($c.number)/index.html"
  $indexableUrls += $classUrl

  foreach ($s in $c.subjects) {
    Add-TreeLine 2 $s.label
    $subDir = Join-Path $classDir $s.slug
    New-Item -ItemType Directory -Path $subDir -Force | Out-Null
    $subUrl = "$classUrl$($s.slug)/"
    $crumbSub = @(
      @{ name = 'Home'; url = "$domain/" },
      @{ name = 'CBSE Study Material'; url = $mainUrl },
      @{ name = "Class $($c.number)"; url = $classUrl },
      @{ name = $s.label; url = $subUrl }
    )
    $headSub = Build-Head $s.title $s.description $subUrl $true @((Get-BreadcrumbLd $crumbSub))

    $chapters = @(Get-ChapterList $s)
    if ($c.academicYear) { $headSub = Add-CurriculumStyles $headSub $c.number }
    $chCards = @()
    foreach ($ch in $chapters) {
      $chSearchKey = "cbse class $($c.number) $($s.label) $($ch.label) "
      if ($c.academicYear) {
        $chSearchKey += "$($ch.slug.Replace('-', ' ')) $($ch.desc) $($s.textbook) chapter $($ch.number)"
        if ($ch.part) { $chSearchKey += " part $($ch.part) textbook chapter $($ch.textbookChapter)" }
      }
      $chCardClass = "sm-card sm-chapter-card"
      $chMedia = "<span class=""sm-card-icon""><i class=""fas fa-book""></i></span>"
      if ($ch.PSObject.Properties['cover'] -and $ch.cover) {
        $coverDir = Join-Path $smDir "class-$($c.number)/images/$($s.slug)"
        if (-not (Test-Path -LiteralPath (Join-Path $coverDir $ch.cover) -PathType Leaf)) {
          throw "Missing chapter artwork: $coverDir/$($ch.cover)"
        }
        $chCardClass += " sm-chapter-card-has-img sm-chapter-card-has-cover"
        $coverUrl = Esc-Attr "/cbse-study-material/class-$($c.number)/images/$($s.slug)/$($ch.cover)"
        $chMedia = "<img class=""sm-chapter-img"" src=""$coverUrl"" alt="""" width=""720"" height=""480"" loading=""lazy"" decoding=""async"" />"
      } elseif ($ch.PSObject.Properties['image'] -and $ch.image) {
        $chCardClass += " sm-chapter-card-has-img"
        $chImage = "/images/$($ch.image).svg"
        $chMedia = "<img class=""sm-chapter-img"" src=""$chImage"" alt=""$($ch.label) - CBSE Class $($c.number) $($s.label)"" loading=""lazy"" />"
      }
      $chNumHtml = ''
      if ($ch.PSObject.Properties['number'] -and $ch.number) { $chNumHtml = '<p class="sm-chapter-num">Chapter ' + "$($ch.number)"; if ($ch.PSObject.Properties['supplementaryNote'] -and $ch.supplementaryNote) { $chNumHtml += ' <span class="sm-status-chip">Supplementary</span>' }; $chNumHtml += '</p>' }
      $chDescHtml = ''
      if ($ch.PSObject.Properties['desc'] -and $ch.desc) { $chDescHtml = '<p class="sm-chapter-desc">' + (Esc-Html $ch.desc) + '</p>' }
      $chStatusHtml = ''
      if ($ch.PSObject.Properties['assessmentStatus'] -and $ch.assessmentStatus) {
        $statusClass = if ($ch.assessmentStatus -match 'Not Assessed') { ' is-formative' } else { '' }
        $chStatusHtml = '<span class="sm-status-chip' + $statusClass + '">' + (Esc-Html $ch.assessmentStatus) + '</span>'
      }
      $chBodyLine = "  <div class=""sm-card-body"">$nl"
      if ($chNumHtml)    { $chBodyLine += "    $chNumHtml$nl" }
      $chBodyLine += "    <h3>$($ch.label)</h3>$nl"
      if ($chDescHtml)   { $chBodyLine += "    $chDescHtml$nl" }
      if ($c.academicYear) {
        $edition = Get-CurriculumEdition $s $ch
        $chBodyLine += "<p class=""curriculum-edition"">$edition</p>$nl"
        $available = @($resourceList | Where-Object { Get-ContentOverride $c.number $s.slug $ch.slug $_.slug })
        $status = if ($available.Count -gt 0) { "$($available.Count) core resources available" }
          elseif ($ch.supplementaryResources) { 'Supplementary activity available' }
          else { 'Study resources coming soon' }
        $chBodyLine += "<p class=""curriculum-availability"">$status</p>$nl"
        $key = Esc-Attr "$($c.academicYear)-$($ch.id)"
        $chBodyLine += "<span class=""sm-status-chip"" data-studied-key=""$key"" hidden>Studied</span>$nl"
      } else {
        $chBodyLine += "    <p>CBSE Class $($c.number) &middot; $($s.label)</p>$nl"
      }
      if ($chStatusHtml) { $chBodyLine += "    $chStatusHtml$nl" }
      if (-not $c.academicYear) {
        $chBodyLine += "    <div class=""sm-chip-row"">$nl      <span class=""sm-chip"">Notes</span><span class=""sm-chip"">Paper</span><span class=""sm-chip"">Quiz</span><span class=""sm-chip"">Test</span>$nl    </div>"
      }
      $chBodyLine += "$nl  </div>"
      if ($c.academicYear) { $chSearchKey = Esc-Attr $chSearchKey }
      $chCards += "<a class=""$chCardClass"" href=""/cbse-study-material/class-$($c.number)/$($s.slug)/$($ch.slug)/"" data-search=""$chSearchKey"">$nl" +
        "  $chMedia$nl" +
        $chBodyLine +
        "$nl</a>"
    }

    $relatedSub = Get-RelatedHtml $s.related
    $pyqSubjectLink = ''
    if ($c.number -eq 12) {
      $pyqQuery = if ($s.slug -eq 'mathematics') { '?class=12&subject=Mathematics#class12-papers' } else { '?class=12#class12-papers' }
      $pyqSubjectLink = "<p class=""sm-pyq-callout""><strong>Board paper practice:</strong> <a href=""/cbse-pyq-papers/$pyqQuery"">Open official Class 12 PYQ archives</a> for this subject.</p>"
    }
    $subBody = "<main class=""sm-page"">$nl  <div class=""container sm-container"">$nl    $(Get-SmCrumbs $crumbSub)$nl    <section class=""sm-hero sm-hero-slim"">$nl      <p class=""sm-eyebrow"">CBSE Class $($c.number)</p>$nl      <h1>$($s.label)</h1>$nl      <p>$($s.heroSub)</p>$nl      <div class=""sm-search"">$nl        <i class=""fas fa-search""></i>$nl        <input type=""text"" id=""smSearch"" placeholder=""Search chapters..."" aria-label=""Search chapters"" />$nl      </div>$nl    </section>$nl    $pyqSubjectLink$nl    <p class=""sm-empty"" id=""smEmpty"" hidden>No matching chapter found.</p>$nl    <div class=""sm-grid"" id=""smGrid"">$nl$($chCards -join "$nl$nl")$nl    </div>$nl    $relatedSub$nl    <a class=""sm-back"" href=""/cbse-study-material/class-$($c.number)/""><i class=""fas fa-arrow-left""></i> Back to Class $($c.number)</a>$nl  </div>$nl</main>"
    if ($c.academicYear) {
      $oldGrid = "<div class=""sm-grid"" id=""smGrid"">$nl$($chCards -join "$nl$nl")$nl    </div>"
      $grouped = Get-CurriculumSubjectList $s $chapters $chCards
      $subBody = $subBody.Replace($oldGrid, "<div class=""curriculum-subject curriculum-$($s.slug)"" id=""smGrid"">$grouped</div>")
    }
    $subPage = "$headSub$nl<body>$nl$navHtml$nl$subBody$nl$footerHtml$nl<script src=""/cbse-study-material/sm.js""></script>$nl$authScripts$nl<script src=""/chatbot/chatbot-loader.js"" defer></script>$nl</body>$nl</html>"
    Set-ContentUtf8 -Path (Join-Path $subDir 'index.html') -Value $subPage
    Write-Host "Generated /cbse-study-material/class-$($c.number)/$($s.slug)/index.html"
    $indexableUrls += $subUrl

    foreach ($ch in $chapters) {
      Add-TreeLine 3 $ch.label
      $chapterResources = @($resourceList)
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -in @('chapter-01','chapter-02','chapter-03')) {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 1 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for the chapter exercises.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-02') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 2 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for the chapter exercises.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-03') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 3 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for the chapter exercises.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-04') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 4 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for the chapter exercises.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-05') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 5 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for the chapter exercises.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-07') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 7 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for the probability exercises.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-10') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 10 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for averages, mixtures and charts.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-09') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 9 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for propositions and converses.' }
      }
      if ($c.number -eq 9 -and $s.slug -eq 'mathematics' -and $ch.slug -eq 'chapter-08') {
        $chapterResources += [pscustomobject]@{ slug = 'solutions'; label = 'Chapter 8 Solutions'; icon = 'fa-square-root-variable'; blurb = 'Original step-by-step solutions for sequences and progressions.' }
      }
      $chDir = Join-Path $subDir $ch.slug
      New-Item -ItemType Directory -Path $chDir -Force | Out-Null
      $chUrl = "$subUrl$($ch.slug)/"
      $chTitle = if ($ch.PSObject.Properties['seoTitle'] -and $ch.seoTitle) { $ch.seoTitle } else { "$($ch.label) | CBSE Class $($c.number) $($s.label) | Vyasa Academy" }
      $chDesc = if ($ch.PSObject.Properties['desc'] -and $ch.desc) { "$(Esc-Html $ch.desc) Notes, practice paper, quiz and chapter test for CBSE Class $($c.number) $($s.label) at Vyasa Academy." } else { "$($ch.label) resources - notes, practice paper, quiz and chapter test for CBSE Class $($c.number) $($s.label) at Vyasa Academy." }
      $crumbCh = @(
        @{ name = 'Home'; url = "$domain/" },
        @{ name = 'CBSE Study Material'; url = $mainUrl },
        @{ name = "Class $($c.number)"; url = $classUrl },
        @{ name = $s.label; url = $subUrl },
        @{ name = $ch.label; url = $chUrl }
      )
      $chOverridePath = Join-Path $smDir "content\class-$($c.number)\$($s.slug)\$($ch.slug)\index.html"
      $hasChapterOverride = Test-Path -LiteralPath $chOverridePath
      $hasScienceLabsAndGame = ($c.academicYear -or ($c.number -eq 7 -and $ch.slug -in @('chapter-01','chapter-02','chapter-03','chapter-04','chapter-05','chapter-06','chapter-07','chapter-08','chapter-09','chapter-10','chapter-11','chapter-12'))) -and $s.slug -eq 'science' -and
        (Get-ContentOverride $c.number $s.slug $ch.slug 'activities') -and
        (Get-ContentOverride $c.number $s.slug $ch.slug 'game')
      # Class 7 Chapters 1–3 authored resources
      # Class 6 Chapter 1 authored resources
      if ($c.number -eq 6 -and $s.slug -eq 'mathematics' -and $ch.slug -in @('chapter-01','chapter-02') -and $hasChapterOverride) {
        $chapterResources = @($resourceList) + @(
          [pscustomobject]@{ slug='solutions'; label='NCERT Solutions'; icon='fa-square-root-variable'; blurb='Original worked solutions mapped to textbook sections and question numbers.' }
          [pscustomobject]@{ slug='question-bank'; label='Question Bank'; icon='fa-list-check'; blurb='150 original practice questions with worked answers.' }
          [pscustomobject]@{ slug='mind-map'; label='Mind Map'; icon='fa-diagram-project'; blurb='Visual map of the chapter’s number and shape patterns.' }
          [pscustomobject]@{ slug='quick-revision'; label='Quick Revision'; icon='fa-bolt'; blurb='Key relationships and rapid recall.' }
          [pscustomobject]@{ slug='activities'; label='Pattern Playground'; icon='fa-flask'; blurb='Explore dot patterns with an interactive Canvas activity.' }
          [pscustomobject]@{ slug='game'; label='Mathematics Game'; icon='fa-gamepad'; blurb='Play Pattern Pathfinder.' }
        )
      } elseif ($c.number -eq 7 -and $s.slug -eq 'mathematics' -and $ch.slug -in @('chapter-01','chapter-02','chapter-03','chapter-04','chapter-05','chapter-06','chapter-07','chapter-08','chapter-09','chapter-10','chapter-11','chapter-12','chapter-13','chapter-14','chapter-15') -and $hasChapterOverride) {
        $chapterResources = @(Get-CurriculumResources $resourceList $s | Where-Object { $_.slug -ne 'lab' })
      } elseif ($hasScienceLabsAndGame) {
        $chapterResources = @(Get-CurriculumResources $resourceList $s | Where-Object { $_.slug -notin @('activities','lab') })
        $chapterResources += @(
          [pscustomobject]@{ slug='activities'; label='Virtual Science Laboratories'; icon='fa-flask'; blurb='Explore scientific ideas through virtual investigations.' }
          [pscustomobject]@{ slug='game'; label='Science Games'; icon='fa-gamepad'; blurb='Use chapter concepts to complete science missions.' }
        )
      } elseif ($c.academicYear -and -not $hasChapterOverride) {
        $chapterResources = @(Get-CurriculumResources $resourceList $s)
      }
      if ($hasChapterOverride) {
        $chPage = Get-Content -LiteralPath $chOverridePath -Raw -Encoding UTF8
        $indexableUrls += $chUrl
        Write-Host "Generated /cbse-study-material/class-$($c.number)/$($s.slug)/$($ch.slug)/index.html (chapter landing override)"
      } else {
      if ($c.academicYear) {
        $headCh = Add-CurriculumStyles (Build-Head $chTitle $chDesc $chUrl $true @((Get-BreadcrumbLd $crumbCh))) $c.number
        $chBody = Get-CurriculumChapterPage $c $s $ch $chapters $chapterResources $crumbCh $subUrl
        $chPage = "$headCh$nl<body>$nl$navHtml$nl$chBody$nl$footerHtml$nl<script src=""/cbse-study-material/sm.js""></script>$nl$authScripts$nl<script src=""/chatbot/chatbot-loader.js"" defer></script>$nl</body>$nl</html>"
        Set-ContentUtf8 -Path (Join-Path $chDir 'index.html') -Value $chPage
        $indexableUrls += $chUrl
        foreach ($r in $chapterResources) {
          Add-TreeLine 4 $r.label
          $overridePath = Get-ContentOverride $c.number $s.slug $ch.slug $r.slug
          if (-not $overridePath) { continue }
          $resDir = Join-Path $chDir $r.slug
          New-Item -ItemType Directory -Path $resDir -Force | Out-Null
          $resourcePage = Get-Content -LiteralPath $overridePath -Raw -Encoding UTF8
          Set-ContentUtf8 -Path (Join-Path $resDir 'index.html') -Value $resourcePage
          $indexableUrls += "$chUrl$($r.slug)/"
        }
        continue
      }
      $headCh = Build-Head $chTitle $chDesc $chUrl $false @((Get-BreadcrumbLd $crumbCh))

      $resCards = @()
      foreach ($r in $chapterResources) {
        $overridePath = Get-ContentOverride $c.number $s.slug $ch.slug $r.slug
        $pendingChip = if ($overridePath) {
          "<span class=""sm-card-go"">View <i class=""fas fa-arrow-right""></i></span>"
        } else {
          "<span class=""sm-coming-chip""><i class=""fas fa-hourglass-half""></i> Coming soon</span>"
        }
        $resCards += "<a class=""sm-card sm-resource-card sm-res-$($r.slug)"" href=""$($r.slug)/"">$nl" +
          "  <span class=""sm-card-icon""><i class=""fas $($r.icon)""></i></span>$nl" +
          "  <div class=""sm-card-body"">$nl    <h3>$($r.label)</h3>$nl    <p>$($r.blurb)</p>$nl    $pendingChip$nl  </div>$nl</a>"
      }

      $chBody = "<main class=""sm-page"">$nl  <div class=""container sm-container"">$nl    $(Get-SmCrumbs $crumbCh)$nl    <section class=""sm-hero sm-hero-slim"">$nl      <p class=""sm-eyebrow"">CBSE Class $($c.number) &middot; $($s.label)</p>$nl      <h1>$($ch.label)</h1>$nl      <p>Choose a resource for this chapter. Notes, practice paper, quiz and chapter test will be published here shortly.</p>$nl    </section>$nl    <div class=""sm-grid sm-grid-2 sm-grid-4"" id=""smGrid"">$nl$($resCards -join "$nl$nl")$nl    </div>$nl    <a class=""sm-back"" href=""/cbse-study-material/class-$($c.number)/$($s.slug)/""><i class=""fas fa-arrow-left""></i> All $($s.label) chapters</a>$nl  </div>$nl</main>"
      if ($ch.PSObject.Properties['cover'] -and $ch.cover) {
        $coverUrl = Esc-Attr "/cbse-study-material/class-$($c.number)/images/$($s.slug)/$($ch.cover)"
        $cover = "<img class=""sm-chapter-cover"" src=""$coverUrl"" alt="""" width=""720"" height=""480"" decoding=""async"" />"
        $heroEnd = "    </section>$nl    <div class=""sm-grid"
        $chBody = $chBody.Replace($heroEnd, "      $cover$nl$heroEnd")
      }
      if ($ch.PSObject.Properties['supplementaryNote'] -and $ch.supplementaryNote) { $chBody = $chBody.Replace("<h1>$($ch.label)</h1>", "<h1>$($ch.label)</h1>$nl      <p class=""sm-status-chip"">$(Esc-Html $ch.supplementaryNote)</p>") }
      $chPage = "$headCh$nl<body>$nl$navHtml$nl$chBody$nl$footerHtml$nl<script src=""/cbse-study-material/sm.js""></script>$nl$authScripts$nl<script src=""/chatbot/chatbot-loader.js"" defer></script>$nl</body>$nl</html>"
      Write-Host "Generated /cbse-study-material/class-$($c.number)/$($s.slug)/$($ch.slug)/index.html"
      }
      Set-ContentUtf8 -Path (Join-Path $chDir 'index.html') -Value $chPage

      foreach ($r in $chapterResources) {
        Add-TreeLine 4 $r.label
        $resDir = Join-Path $chDir $r.slug
        New-Item -ItemType Directory -Path $resDir -Force | Out-Null
        $resUrl = "$chUrl$($r.slug)/"
        $resTitle = "$($r.label) - $($ch.label) | CBSE Class $($c.number) $($s.label) | Vyasa Academy"
        $resDesc = "$($r.label) for $($ch.label) of CBSE Class $($c.number) $($s.label). Content is being prepared and will appear here shortly."
        $crumbRes = @(
          @{ name = 'Home'; url = "$domain/" },
          @{ name = 'CBSE Study Material'; url = $mainUrl },
          @{ name = "Class $($c.number)"; url = $classUrl },
          @{ name = $s.label; url = $subUrl },
          @{ name = $ch.label; url = $chUrl },
          @{ name = $r.label; url = $resUrl }
        )
        $headRes = Build-Head $resTitle $resDesc $resUrl $false @((Get-BreadcrumbLd $crumbRes))

        $chipLinks = @()
        foreach ($rr in $chapterResources) {
          $activeClass = if ($rr.slug -eq $r.slug) { ' is-active' } else { '' }
          $chipLinks += "<a class=""sm-chip-link$activeClass"" href=""../$($rr.slug)/"">$($rr.label)</a>"
        }

        $resBody = "<main class=""sm-page"">$nl  <div class=""container sm-container"">$nl    $(Get-SmCrumbs $crumbRes)$nl    <section class=""sm-placeholder"">$nl      <span class=""sm-ph-icon""><i class=""fas $($r.icon)""></i></span>$nl      <h1>$($r.label)</h1>$nl      <p class=""sm-ph-sub"">CBSE Class $($c.number) $($s.label) &middot; $($ch.label)</p>$nl      <p class=""sm-ph-note""><i class=""fas fa-hourglass-half""></i> Content coming soon.</p>$nl      <div class=""sm-ph-actions"">$nl        <a class=""btn btn-secondary"" href=""../""><i class=""fas fa-arrow-left""></i> Back to $($ch.label)</a>$nl      </div>$nl    </section>$nl    <nav class=""sm-chips"" aria-label=""Chapter resources"">$nl$($chipLinks -join "$nl")$nl    </nav>$nl  </div>$nl</main>"
        $resPage = "$headRes$nl<body>$nl$navHtml$nl$resBody$nl$footerHtml$nl<script src=""/cbse-study-material/sm.js""></script>$nl$authScripts$nl<script src=""/chatbot/chatbot-loader.js"" defer></script>$nl</body>$nl</html>"
        $overridePath = Get-ContentOverride $c.number $s.slug $ch.slug $r.slug
        if ($overridePath) {
          $resPage = Get-Content -LiteralPath $overridePath -Raw -Encoding UTF8
          $indexableUrls += $resUrl
          Write-Host "Generated .../$($ch.slug)/$($r.slug)/index.html (content override)"
        } else {
          if ($c.number -eq 12 -and $r.slug -eq 'practice-paper') {
            $pyqQuery = if ($s.slug -eq 'mathematics') { '?class=12&amp;subject=Mathematics#class12-papers' } else { '?class=12#class12-papers' }
            $pyqCallout = "<p class=""sm-pyq-callout""><strong>More board practice:</strong> <a href=""/cbse-pyq-papers/$pyqQuery"">Open official Class 12 previous year paper archives</a>.</p>$nl    "
            $resPage = $resPage.Replace('<nav class="sm-chips"', "$pyqCallout<nav class=""sm-chips""")
          }
          Write-Host "Generated /cbse-study-material/class-$($c.number)/$($s.slug)/$($ch.slug)/$($r.slug)/index.html"
        }
        Set-ContentUtf8 -Path (Join-Path $resDir 'index.html') -Value $resPage
      }

      # Preserve nested assessments and coverage for the authored Class 7 chapters.
      # Class 6 Maths Chapter 1 resource variants are copied alongside the authored Class 7 resources.
      if (($c.number -eq 6 -and $s.slug -eq 'mathematics' -and $ch.slug -in @('chapter-01','chapter-02')) -or ($c.number -eq 7 -and $s.slug -eq 'mathematics' -and $ch.slug -in @('chapter-01','chapter-02','chapter-03','chapter-04','chapter-05','chapter-06','chapter-07','chapter-08','chapter-09','chapter-10','chapter-11','chapter-12','chapter-13','chapter-14','chapter-15')) -or ($c.number -eq 7 -and $s.slug -eq 'science' -and $ch.slug -in @('chapter-01','chapter-02','chapter-03','chapter-04','chapter-05','chapter-06','chapter-07','chapter-08','chapter-09','chapter-10','chapter-11','chapter-12'))) {
        foreach ($extra in @('quiz/variant-a','quiz/variant-b','quiz/variant-c','practice-paper/variant-a','practice-paper/variant-b','practice-paper/variant-c','test/variant-a','test/variant-b','test/variant-c','coverage')) {
          $extraSource = Join-Path $smDir "content/class-$($c.number)/$($s.slug)/$($ch.slug)/$extra/index.html"
          if (Test-Path -LiteralPath $extraSource) {
            $extraDir = Join-Path $chDir $extra
            New-Item -ItemType Directory -Path $extraDir -Force | Out-Null
            Copy-Item -LiteralPath $extraSource -Destination (Join-Path $extraDir 'index.html') -Force
            $indexableUrls += "$chUrl$extra/"
          }
        }
      }

      # Publish an explicitly authored solutions page only when that chapter
      # has a matching content override. This avoids creating placeholder
      # solutions pages for chapters that are still being prepared.
      $solutionsOverridePath = Join-Path $smDir "content\class-$($c.number)\$($s.slug)\$($ch.slug)\solutions\index.html"
      $hasSolutionsResource = @($chapterResources | Where-Object { $_.slug -eq 'solutions' }).Count -gt 0
      if (-not $hasSolutionsResource -and (Test-Path -LiteralPath $solutionsOverridePath)) {
        $solutionsDir = Join-Path $chDir 'solutions'
        New-Item -ItemType Directory -Path $solutionsDir -Force | Out-Null
        $solutionsPage = Get-Content -LiteralPath $solutionsOverridePath -Raw -Encoding UTF8
        Set-ContentUtf8 -Path (Join-Path $solutionsDir 'index.html') -Value $solutionsPage
        $solutionsUrl = "$chUrl`solutions/"
        $indexableUrls += $solutionsUrl
        Add-TreeLine 4 'Worked Solutions'
        Write-Host "Generated $solutionsUrl (content override)"
      }
    }
  }
}

# ================= ARTIFACTS =================
Set-ContentUtf8 -Path (Join-Path $smDir 'indexable-urls.txt') -Value (($indexableUrls | Sort-Object -Unique) -join $nl)
Set-ContentUtf8 -Path (Join-Path $smDir 'study-tree.txt') -Value ($treeLines -join $nl)

Write-Host ""
Write-Host "Done. Indexable URLs: $($indexableUrls.Count)"

# Add lightweight, local Class 9 chapter illustrations after page generation.
# The enhancer is safe to re-run and uses locally hosted optimized images.
& (Join-Path $smDir 'apply-class9-visuals.ps1')

# Add chapter-specific 3D artwork and the compact card layout to Class 10 pages.
& (Join-Path $smDir 'apply-class10-visuals.ps1')

# Add the same resource choices to other chapter overviews after visual styling.
Update-ChapterResourceCards

