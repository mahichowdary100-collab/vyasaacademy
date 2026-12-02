# Shared renderer for versioned CBSE curriculum pages.
function Add-CurriculumStyles([string]$head, [int]$gradeNumber) {
  $link = '/cbse-study-material/class-' + $gradeNumber + '/curriculum.css'
  return $head.Replace('</head>', '<link rel="stylesheet" href="' + $link + '" />' + $nl + '</head>')
}

function Get-CurriculumResources($base, $subject) {
  $resources = @($base | Sort-Object { [array]::IndexOf(@('notes','quiz','practice-paper','test'), $_.slug) })
  $resources += @(
    [pscustomobject]@{ slug='solutions'; label='NCERT Textbook Solutions'; icon='fa-pen-ruler'; blurb='Worked solutions to the textbook exercises.' }
    [pscustomobject]@{ slug='question-bank'; label='Question Bank'; icon='fa-list-check'; blurb='Extra questions organised by topic.' }
    [pscustomobject]@{ slug='mind-map'; label='Mind Map'; icon='fa-diagram-project'; blurb='Connect the main ideas of the chapter.' }
    [pscustomobject]@{ slug='quick-revision'; label='Quick Revision'; icon='fa-stopwatch'; blurb='Review key concepts before a test.' }
    [pscustomobject]@{ slug='activities'; label='Interactive Learning Activities'; icon='fa-puzzle-piece'; blurb='Explore the chapter through guided activities.' }
  )
  $interactive = if ($subject.slug -eq 'science') {
    [pscustomobject]@{ slug='lab'; label='Virtual Science Laboratories'; icon='fa-flask'; blurb='Explore concepts through a virtual experiment.' }
  } else {
    [pscustomobject]@{ slug='game'; label='Maths Games'; icon='fa-gamepad'; blurb='Apply chapter concepts through games.' }
  }
  return $resources + @($interactive)
}

function Get-CurriculumEdition($subject, $chapter) {
  $text = $subject.textbook
  if ($chapter.part) { $text += " &middot; Part $($chapter.part)" }
  return "$text &middot; Textbook chapter $($chapter.textbookChapter)"
}

function Get-CurriculumCards($grade, $subject, $chapter, $resources, [hashtable]$targets = @{}) {
  foreach ($resource in $resources) {
    $override = Get-ContentOverride $grade.number $subject.slug $chapter.slug $resource.slug
    $related = @($chapter.supplementaryResources | Where-Object { $_.kind -eq $resource.slug })
    $label = Esc-Html $resource.label
    $blurb = Esc-Html $resource.blurb
    if ($related.Count -gt 0 -and -not $override) {
      $blurb = 'Open the related resources below for extra practice.'
      $card = '<a href="#related-activities"'
      $status = '<span class="sm-card-go">Related activities</span>'
      $end = '</a>'
    } elseif ($override) {
      $card = '<a href="' + (Esc-Attr $resource.slug) + '/"'
      $status = '<span class="sm-card-go">View</span>'
      $end = '</a>'
    } elseif ($targets.ContainsKey($resource.slug)) {
      $card = '<a href="' + (Esc-Attr $targets[$resource.slug]) + '"'
      $status = '<span class="sm-card-go">Open in notes</span>'
      $end = '</a>'
    } else {
      $card = '<article'
      $status = '<span class="sm-coming-chip">Coming soon</span>'
      $end = '</article>'
    }
    $card + ' class="sm-card sm-resource-card sm-res-' + $resource.slug + '"><span class="sm-card-icon" aria-hidden="true"><i class="fas ' + $resource.icon + '"></i></span><div class="sm-card-body"><h3>' + $label + '</h3><p>' + $blurb + '</p>' + $status + '</div>' + $end
  }
}

function Get-CurriculumChapterPage($grade, $subject, $chapter, $chapters, $resources, $crumbs, [string]$backUrl) {
  $cards = @(Get-CurriculumCards $grade $subject $chapter $resources) -join $nl
  $edition = Get-CurriculumEdition $subject $chapter
  $title = Esc-Html $chapter.label
  $description = Esc-Html $chapter.desc
  $cover = Esc-Attr "/cbse-study-material/class-$($grade.number)/images/$($subject.slug)/$($chapter.cover)"
  $extra = ''
  if ($chapter.supplementaryResources) {
    $linkItems = foreach ($item in $chapter.supplementaryResources) {
      '<li><a href="' + (Esc-Attr $item.url) + '">' + (Esc-Html $item.label) + '</a><p>' + (Esc-Html $item.blurb) + '</p></li>'
    }
    $extra = '    <section class="curriculum-related" id="related-activities" aria-labelledby="activities-title"><h2 id="activities-title">Supplementary activities</h2><ul>' + ($linkItems -join $nl) + '</ul></section>'
  }
  $pos = [array]::IndexOf($chapters, $chapter)
  $sequence = @()
  if ($pos -gt 0) {
    $previous = $chapters[$pos-1]
    $sequence += '<a rel="prev" href="../' + (Esc-Attr $previous.slug) + '/"><span>Previous chapter</span><strong>' + (Esc-Html $previous.label) + '</strong></a>'
  }
  if ($pos -lt $chapters.Count-1) {
    $next = $chapters[$pos+1]
    $sequence += '<a rel="next" href="../' + (Esc-Attr $next.slug) + '/"><span>Next chapter</span><strong>' + (Esc-Html $next.label) + '</strong></a>'
  }
  $textbook = if ($chapter.part -eq 'II') { $subject.partTwoUrl } else { $subject.textbookUrl }
  $progressKey = Esc-Attr "$($grade.academicYear)-$($chapter.id)"
  $year = Esc-Html $grade.academicYear
  @"
<main class="sm-page curriculum-page curriculum-$($subject.slug)">
  <div class="container sm-container">
    $(Get-SmCrumbs $crumbs)
    <header class="sm-hero curriculum-chapter-hero">
      <div>
        <p class="sm-eyebrow">CBSE Class $($grade.number) &middot; $($subject.label) &middot; Chapter $($chapter.number)</p>
        <h1>$title</h1>
        <p>$description</p>
        <p class="curriculum-edition">$edition &middot; $year</p>
        <p><a href="$(Esc-Attr $textbook)">Official NCERT textbook</a></p>
      </div>
      <img src="$cover" alt="" width="720" height="480" decoding="async" />
    </header>
    <div class="curriculum-progress" data-chapter-progress="$progressKey" hidden>
      <label><input type="checkbox" data-study-check /> Mark as studied</label>
      <small>Saved in this browser</small>
    </div>
    <section aria-labelledby="chapter-resources-title">
      <h2 id="chapter-resources-title">Chapter resources</h2>
      <div class="sm-grid curriculum-resources">$cards</div>
    </section>
$extra
    <nav class="curriculum-sequence" aria-label="Chapter navigation">$($sequence -join $nl)</nav>
    <a class="sm-back" href="$backUrl">All $($subject.label) chapters</a>
  </div>
</main>
"@
}

function Get-CurriculumSubjectList($subject, $chapters, $cards) {
  $markup = @()
  foreach ($group in @($chapters | Group-Object part)) {
    $part = $group.Name
    if ($part) {
      $heading = "$($subject.textbook) Part $part"
      $start = $group.Group[0].number
      $finish = $group.Group[-1].number
      $details = "<p>Website chapters $start&ndash;$finish &middot; Textbook chapters 1&ndash;$($group.Count)</p>"
    } else {
      $heading = $subject.textbook
      $details = "<p>$($group.Count) chapters</p>"
    }
    $rendered = @($group.Group | ForEach-Object { $cards[$_.number-1] }) -join $nl
    $markup += "<section class=""curriculum-group"" data-chapter-group><h2>$heading</h2>$details<div class=""sm-grid"">$rendered</div></section>"
  }
  return $markup -join $nl
}

function Add-ChapterResourceCards([string]$page, $grade, $subject, $chapter) {
  $sectionPattern = '(?s)    <section aria-labelledby="more-chapter-resources"(?: class="container sm-container")?>.*?</section>(?:\r?\n)?'
  $page = $page -replace $sectionPattern, ''
  $existing = @([regex]::Matches($page, '(?is)<a\b[^>]*\bhref\s*=\s*["'']([^"'']+)["''][^>]*>'))
  $notes = Get-ContentOverride $grade.number $subject.slug $chapter.slug 'notes'
  $knownSections = @{
    'question-bank' = @('question-bank','practice')
    'mind-map' = @('mind-map','mindmap')
    'quick-revision' = @('quick-revision','revision')
    'activities' = @('activities','interactive-activities','interactive')
    'lab' = @('lab','virtual-lab')
  }
  $targets = @{}
  if ($notes) {
    $notesPage = Get-Content -LiteralPath $notes -Raw -Encoding UTF8
    foreach ($kind in $knownSections.Keys) {
      foreach ($anchor in $knownSections[$kind]) {
        if ($notesPage -match ('\bid=["'']' + [regex]::Escape($anchor) + '["'']')) {
          $targets[$kind] = 'notes/#' + $anchor
          break
        }
      }
    }
  }
  $chapterPath = "/cbse-study-material/class-$($grade.number)/$($subject.slug)/$($chapter.slug)/"
  $extras = @(Get-CurriculumResources $resourceList $subject | Where-Object { $_.slug -notin $resourceList.slug })
  $missing = foreach ($option in $extras) {
    $route = [regex]::Escape($option.slug)
    $cardClass = '(?i)\bsm-res-' + $route + '(?=[\s"''])'
    $resourcePath = '^(?:\./|' + [regex]::Escape($chapterPath) + ')?' + $route + '/?(?:[?#].*)?$'
    $matched = $existing | Where-Object {
      $_.Value -match $cardClass -or $_.Groups[1].Value -match $resourcePath -or
      ($option.slug -eq 'game' -and $_.Groups[1].Value -match '^/maths-games/[^/]+/') -or
      ($option.slug -eq 'lab' -and $_.Groups[1].Value -match '^/science-virtual-labs/[^/]+/')
    } | Select-Object -First 1
    if (-not $matched) { $option }
  }
  $cards = @(Get-CurriculumCards $grade $subject $chapter $missing $targets)
  if ($cards.Count -eq 0) { return $page }

  $section = '    <section aria-labelledby="more-chapter-resources">' + $nl +
    '      <h2 id="more-chapter-resources">More chapter resources</h2>' + $nl +
    '      <div class="sm-grid sm-grid-2 sm-grid-4">' + $nl + ($cards -join $nl) + $nl +
    '      </div>' + $nl + '    </section>' + $nl
  $back = [regex]::Match($page, '(?im)^    <a class="sm-back"')
  if ($back.Success) { return $page.Insert($back.Index, $section) }
  $end = $page.IndexOf('</main>', [StringComparison]::OrdinalIgnoreCase)
  if ($end -lt 0) { throw "Missing main element for $chapterPath" }
  return $page.Insert($end, $section.Replace('aria-labelledby="more-chapter-resources"', 'aria-labelledby="more-chapter-resources" class="container sm-container"'))
}

function Update-ChapterResourceCards {
  $count = 0
  foreach ($grade in $data.classes | Where-Object { -not $_.academicYear }) {
    foreach ($subject in $grade.subjects) {
      foreach ($chapter in @(Get-ChapterList $subject)) {
        $relative = "class-$($grade.number)/$($subject.slug)/$($chapter.slug)/index.html"
        $file = Join-Path $smDir $relative
        $before = Get-Content -LiteralPath $file -Raw -Encoding UTF8
        $after = Add-ChapterResourceCards $before $grade $subject $chapter
        if ($after -cne $before) { Set-ContentUtf8 -Path $file -Value $after }
        $count++
      }
    }
  }
  Write-Host "Checked additional resource cards on $count CBSE chapter pages."
}
