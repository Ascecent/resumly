<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    @if (! empty($fontFallbackUrl))
        <link rel="stylesheet" href="{{ $fontFallbackUrl }}">
    @endif
    <style>
        {!! $fontFaceCss !!}

        @page {
            size: {{ $pageSize }};
            margin: {{ $marginY }}mm {{ $marginX }}mm;
        }

        * {
            box-sizing: border-box;
        }

        html,
        body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #171717;
            font-family: {!! $fontFamily !!};
            font-size: {{ $basePt }}pt;
            line-height: {{ $lineHeight }};
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        a {
            color: inherit;
            text-decoration: none;
        }

        .header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 16px;
            margin-bottom: 16px;
        }

        .header.align-center {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 10px;
        }

        .header.align-right {
            flex-direction: row-reverse;
            text-align: right;
        }

        .header-main {
            flex: 1;
            min-width: 0;
        }

        .name-row {
            margin: 0;
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            gap: 0 12px;
            line-height: 1.2;
        }

        .header.align-center .name-row {
            justify-content: center;
        }

        .header.align-right .name-row {
            justify-content: flex-end;
        }

        .full-name {
            font-size: {{ $namePt }}pt;
            font-weight: 700;
            color: #0a0a0a;
        }

        .headline {
            font-size: {{ $headlinePt }}pt;
            font-weight: 400;
            font-style: italic;
            color: #404040;
        }

        .contacts {
            margin-top: 6px;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px 16px;
            font-size: 0.9em;
            color: #404040;
        }

        .header.align-center .contacts {
            justify-content: center;
        }

        .header.align-right .contacts {
            justify-content: flex-end;
        }

        .contact-item {
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }

        .contact-icon {
            display: inline-flex;
            align-items: center;
            color: {{ $accent }};
        }

        .photo {
            width: 64px;
            height: 64px;
            border-radius: 9999px;
            object-fit: cover;
            flex-shrink: 0;
        }

        .sidebar-layout {
            display: grid;
            grid-template-columns: 210px 1fr;
            gap: 24px;
        }

        .section {
            margin-bottom: {{ $entryGap + 4 }}px;
        }

        .section-heading {
            margin: 0 0 8px;
            padding-bottom: 2px;
            border-bottom: 1.5px solid {{ $accent }};
            color: {{ $accent }};
            font-size: {{ $headingPt }}pt;
            font-weight: 700;
            letter-spacing: 0.05em;
            text-transform: uppercase;
            break-after: avoid;
        }

        .skills-grid {
            display: grid;
            list-style: none;
            margin: 0;
            padding: 0;
            gap: 4px 16px;
        }

        .skills-grid li {
            display: flex;
            align-items: baseline;
            gap: 6px;
        }

        .skill-bullet {
            color: {{ $accent }};
        }

        .skill-level {
            color: #525252;
        }

        .entries {
            display: flex;
            flex-direction: column;
            gap: {{ $entryGap }}px;
        }

        .entry {
            break-inside: avoid;
        }

        .entry.with-dates {
            display: grid;
            grid-template-columns: 124px 1fr;
            gap: 16px;
        }

        .entry-row {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 16px;
        }

        .entry-row-top {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 16px;
        }

        .entry-meta-right {
            flex-shrink: 0;
            text-align: right;
            color: #404040;
        }

        .entry-meta-inline {
            color: #525252;
        }

        .entry-dates {
            color: #404040;
        }

        .entry-location {
            color: #525252;
        }

        .entry-body {
            min-width: 0;
            flex: 1;
        }

        .entry-header {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            gap: 0 6px;
        }

        .entry-title {
            font-weight: 700;
            color: #171717;
        }

        .entry-title a,
        .entry-org a {
            text-decoration: underline;
        }

        .entry-org {
            font-style: italic;
            color: #262626;
        }

        .rich-html {
            margin-top: 4px;
            color: #262626;
        }

        .profile-html {
            color: #262626;
        }

        .rich-html p,
        .profile-html p {
            margin: 0 0 4px;
        }

        .rich-html p:last-child,
        .profile-html p:last-child {
            margin-bottom: 0;
        }

        .rich-html ul,
        .profile-html ul {
            list-style-type: disc;
            padding-left: 18px;
            margin: 3px 0;
        }

        .rich-html ol,
        .profile-html ol {
            list-style-type: decimal;
            padding-left: 18px;
            margin: 3px 0;
        }

        .rich-html li,
        .profile-html li {
            margin-bottom: 2px;
        }

        .rich-html a,
        .profile-html a {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <header class="header align-{{ $headerAlign }}">
        <div class="header-main">
            <h1 class="name-row">
                <span class="full-name">{{ $fullName !== '' ? $fullName : 'Your Name' }}</span>
                @if ($headline !== '')
                    <span class="headline">{{ $headline }}</span>
                @endif
            </h1>

            @if ($contactItems !== [])
                <div class="contacts">
                    @foreach ($contactItems as $item)
                        <span class="contact-item">
                            @if ($showContactIcons)
                                <span class="contact-icon">
                                    @switch($item['type'])
                                        @case('github')
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0.297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                                            @break
                                        @case('linkedin')
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                                            @break
                                        @case('email')
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                                            @break
                                        @case('phone')
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                            @break
                                        @case('location')
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                                            @break
                                        @default
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                                    @endswitch
                                </span>
                            @endif

                            @if ($item['href'])
                                <a href="{{ $item['href'] }}">{{ $item['value'] }}</a>
                            @else
                                <span>{{ $item['value'] }}</span>
                            @endif
                        </span>
                    @endforeach
                </div>
            @endif
        </div>

        @if ($showPhoto && $photoDataUri)
            <img src="{{ $photoDataUri }}" alt="" class="photo">
        @endif
    </header>

    @php
        $renderSections = function (array $sections): void {
            foreach ($sections as $section) {
                echo '<section class="section">';

                if ($section['type'] === 'profile') {
                    echo '<div class="profile-html">'.$section['body'].'</div>';
                } else {
                    echo '<h2 class="section-heading" style="text-align: '.e($section['headingAlign']).';">'.e($section['heading']).'</h2>';

                    if ($section['isGrid']) {
                        echo '<ul class="skills-grid" style="grid-template-columns: repeat('.(int) $section['columns'].', minmax(0, 1fr));">';
                        foreach ($section['entries'] as $entry) {
                            echo '<li><span class="skill-bullet">•</span><span>'.e($entry['title']);
                            if ($entry['level']) {
                                echo '<span class="skill-level"> — '.e($entry['level']).'</span>';
                            }
                            echo '</span></li>';
                        }
                        echo '</ul>';
                    } else {
                        $layout = (string) ($section['entryLayout'] ?? 'left-column');
                        echo '<div class="entries">';
                        foreach ($section['entries'] as $entry) {
                            $primaryHtml = $entry['primaryUrl']
                                ? '<a href="'.e($entry['primaryUrl']).'">'.e($entry['primaryText']).'</a>'
                                : e($entry['primaryText']);
                            $secondaryHtml = $entry['secondaryText'] !== ''
                                ? ($entry['secondaryUrl']
                                    ? '<a href="'.e($entry['secondaryUrl']).'">'.e($entry['secondaryText']).'</a>'
                                    : e($entry['secondaryText']))
                                : '';
                            $descHtml = $entry['description'] !== ''
                                ? '<div class="rich-html">'.$entry['description'].'</div>'
                                : '';

                            if ($layout === 'right-aligned') {
                                echo '<article class="entry"><div class="entry-row-top"><div class="entry-body">';
                                echo '<span class="entry-title">'.$primaryHtml.'</span>';
                                if ($secondaryHtml !== '') {
                                    echo '<span class="entry-org">, '.$secondaryHtml.'</span>';
                                }
                                echo '</div>';
                                if ($entry['hasDateColumn']) {
                                    echo '<div class="entry-meta-right">';
                                    if ($entry['dates'] !== '') {
                                        echo '<div>'.e($entry['dates']).'</div>';
                                    }
                                    if ($entry['location'] !== '') {
                                        echo '<div class="entry-location">'.e($entry['location']).'</div>';
                                    }
                                    echo '</div>';
                                }
                                echo '</div>'.$descHtml.'</article>';
                            } elseif ($layout === 'two-row') {
                                echo '<article class="entry"><div class="entry-row">';
                                echo '<span class="entry-title">'.$primaryHtml.'</span>';
                                if ($entry['dates'] !== '') {
                                    echo '<span class="entry-meta-right">'.e($entry['dates']).'</span>';
                                }
                                echo '</div>';
                                if ($secondaryHtml !== '' || $entry['location'] !== '') {
                                    echo '<div class="entry-row">';
                                    echo '<span class="entry-org">'.$secondaryHtml.'</span>';
                                    if ($entry['location'] !== '') {
                                        echo '<span class="entry-meta-right entry-location">'.e($entry['location']).'</span>';
                                    }
                                    echo '</div>';
                                }
                                echo $descHtml.'</article>';
                            } elseif ($layout === 'stacked') {
                                $metaLine = implode(' · ', array_filter([$entry['dates'], $entry['location']], fn (string $p): bool => $p !== ''));
                                echo '<article class="entry"><div class="entry-header">';
                                echo '<span class="entry-title">'.$primaryHtml.'</span>';
                                if ($secondaryHtml !== '') {
                                    echo '<span class="entry-org">, '.$secondaryHtml.'</span>';
                                }
                                echo '</div>';
                                if ($metaLine !== '') {
                                    echo '<div class="entry-meta-inline">'.e($metaLine).'</div>';
                                }
                                echo $descHtml.'</article>';
                            } else {
                                $class = $entry['hasDateColumn'] ? 'entry with-dates' : 'entry';
                                echo '<article class="'.$class.'">';
                                if ($entry['hasDateColumn']) {
                                    echo '<div class="entry-dates">';
                                    if ($entry['dates'] !== '') {
                                        echo '<div>'.e($entry['dates']).'</div>';
                                    }
                                    if ($entry['location'] !== '') {
                                        echo '<div class="entry-location">'.e($entry['location']).'</div>';
                                    }
                                    echo '</div>';
                                }
                                echo '<div class="entry-body"><div class="entry-header">';
                                echo '<span class="entry-title">'.$primaryHtml.'</span>';
                                if ($secondaryHtml !== '') {
                                    echo '<span class="entry-org">, '.$secondaryHtml.'</span>';
                                }
                                echo '</div>'.$descHtml.'</div></article>';
                            }
                        }
                        echo '</div>';
                    }
                }

                echo '</section>';
            }
        };
    @endphp

    @if ($isSidebar)
        <div class="sidebar-layout">
            <div>@php($renderSections($sideSections))</div>
            <div>@php($renderSections($mainSections))</div>
        </div>
    @else
        @php($renderSections($mainSections))
    @endif
</body>
</html>
