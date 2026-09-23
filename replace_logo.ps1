$files = Get-ChildItem -Path "c:\Users\DELL\OneDrive\Desktop\Smart_Study_Frontend\src\pages" -Filter "*.jsx" -Recurse

foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw
    
    # 1. Student / Learning Portal replacements
    $pattern1 = '<BookOpen className="h-6 w-6 text-(blue|indigo)-100" />\s*<span className="font-bold text-xl tracking-tight[^>]*>.*?</span>'
    $replacement1 = '<img src="/logo.png" alt="Learnlytics" className="h-8 w-8 object-contain rounded bg-white/20 p-0.5 cursor-pointer" onClick={() => navigate(''/student-dashboard'')} />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate(''/student-dashboard'')}>Learnlytics</span>'
    
    if ($content -match $pattern1) {
        $content = [System.Text.RegularExpressions.Regex]::Replace($content, $pattern1, $replacement1)
    }

    # 2. Faculty Portal replacements
    $pattern2 = '<(LayoutList|BookOpen) className="h-6 w-6 text-emerald-400" />\s*<span className="font-bold text-xl tracking-tight[^>]*>.*?Portal</span>'
    $replacement2 = '<img src="/logo.png" alt="Learnlytics" className="h-8 w-8 object-contain rounded bg-white/20 p-0.5 cursor-pointer" onClick={() => navigate(''/faculty-dashboard'')} />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate(''/faculty-dashboard'')}>Learnlytics</span>'
    
    if ($content -match $pattern2) {
        $content = [System.Text.RegularExpressions.Regex]::Replace($content, $pattern2, $replacement2)
    }

    Set-Content -Path $f.FullName -Value $content
}
