import os

BASE_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "images")

SUBDIRS = [
    "hero", "athletes", "intelligence", "ui", "sports", 
    "laboratory", "icons", "backgrounds", "investigations", 
    "evidence", "cases", "reports", "datasets", "audit", "settings"
]

for sub in SUBDIRS:
    os.makedirs(os.path.join(BASE_DIR, sub), exist_ok=True)

def create_svg(filename: str, width: int, height: int, title: str, subtitle: str, accent_color: str = "#16A34A"):
    path = os.path.join(BASE_DIR, filename)
    svg_content = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" fill="none">
        <!-- Dark Emerald Base -->
        <rect width="{width}" height="{height}" fill="#06120B"/>
        
        <!-- Radial Intelligence Glow -->
        <radialGradient id="grad_{title.replace(' ', '_').replace('&', 'and')}" cx="60%" cy="40%" r="70%">
            <stop offset="0%" stop-color="{accent_color}" stop-opacity="0.35"/>
            <stop offset="60%" stop-color="#081A10" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#06120B" stop-opacity="1"/>
        </radialGradient>
        <rect width="{width}" height="{height}" fill="url(#grad_{title.replace(' ', '_').replace('&', 'and')})"/>
        
        <!-- Grid Pattern Overlay -->
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E4D2D" stroke-width="0.5" opacity="0.35"/>
        </pattern>
        <rect width="{width}" height="{height}" fill="url(#grid)"/>

        <!-- Cyber Telemetry Circles & Light Trails -->
        <circle cx="{width*0.78}" cy="{height*0.48}" r="{min(width, height)*0.38}" stroke="{accent_color}" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.5"/>
        <circle cx="{width*0.78}" cy="{height*0.48}" r="{min(width, height)*0.22}" stroke="#86EFAC" stroke-width="1" opacity="0.6"/>
        <circle cx="{width*0.78}" cy="{height*0.48}" r="{min(width, height)*0.08}" fill="{accent_color}" opacity="0.25"/>

        <path d="M {width*0.4} {height*0.25} L {width*0.65} {height*0.48} L {width*0.92} {height*0.35}" stroke="{accent_color}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
        <circle cx="{width*0.65}" cy="{height*0.48}" r="4" fill="#22C55E"/>
        <circle cx="{width*0.92}" cy="{height*0.35}" r="4" fill="#86EFAC"/>

        <!-- Text Overlay -->
        <text x="60" y="{height*0.42}" font-family="Inter, sans-serif" font-size="28" font-weight="900" fill="#F8FAFC" letter-spacing="1.8">{title.upper()}</text>
        <text x="60" y="{height*0.56}" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="#86EFAC" letter-spacing="2">{subtitle.upper()}</text>
        <line x1="60" y1="{height*0.64}" x2="380" y2="{height*0.64}" stroke="{accent_color}" stroke-width="2.5" opacity="0.85"/>
    </svg>"""
    
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg_content)

# Complete Asset Catalog Mapping
ASSETS = [
    # Hero images
    ("hero/intelligence-command-center.svg", 1200, 600, "Intelligence Command Center", "System-wide analytical signals & priorities"),
    ("hero/athlete-analysis.svg", 1200, 600, "Athlete Intelligence Engine", "Multi-dimensional testing & performance tracking"),
    ("hero/sports-integrity.svg", 1200, 600, "Sports Integrity Platform", "Pattern detection & decision support"),

    # UI Banner Heros
    ("ui/dashboard-hero.svg", 1000, 400, "Command Center Overview", "Real-time decision support telemetry"),
    ("ui/investigation-hero.svg", 1000, 400, "Investigation Case Workspace", "Evidence metadata & timeline management"),
    ("ui/analytics-hero.svg", 1000, 400, "ML Anomaly Analytics", "Isolation Forest & Local Outlier Factor"),
    ("ui/reports-hero.svg", 1000, 400, "Intelligence Briefings", "Confidential official case reports"),

    # Module Assets
    ("reports/intelligence-report.svg", 800, 500, "Intelligence Reporting Workspace", "Official analytical briefing generation"),
    ("reports/analytics-report.svg", 800, 500, "Analytics Summary Report", "System-wide investigation risk trends"),
    ("datasets/dataset-analysis.svg", 800, 500, "Data Operations Intelligence", "CSV dataset ingest, validation & ML feature mapping"),
    ("datasets/data-import.svg", 800, 500, "Dataset Validation Vault", "Row-level integrity verification"),
    ("audit/audit-monitor.svg", 800, 500, "Security Audit Command Center", "Immutable activity logging & telemetry"),
    ("audit/security-audit.svg", 800, 500, "RBAC Security Monitor", "Role-based authorization tracking"),
    ("settings/system-settings.svg", 800, 500, "System Configuration Center", "ML weights & platform parameters"),
    ("settings/configuration-panel.svg", 800, 500, "Risk Scoring Weights", "Isolation Forest & LOF parameter tuning"),

    # Investigations & Evidence
    ("investigations/case-workspace.svg", 1000, 400, "Investigation Case Workspace", "Case review workflow & metadata"),
    ("investigations/kanban-board.svg", 1000, 400, "Investigation Kanban Workflow", "Triage, evidence review & decision pipeline"),
    ("evidence/evidence-vault.svg", 800, 500, "Evidence Vault", "Secure metadata & chain of custody"),
    ("evidence/laboratory-specimen.svg", 800, 500, "Laboratory Specimen Analysis", "Biological testing sample metadata"),
    ("evidence/document-metadata.svg", 800, 500, "Document Evidence Metadata", "Analytical dossier & intelligence attachments"),
    ("cases/case-review.svg", 800, 500, "Authorized Case Review", "Prioritized analytical indicator review"),

    # Intelligence & Lab Images
    ("intelligence/biological-analysis.svg", 800, 500, "Biological Marker Profiling", "Serum & haematological variance tracking"),
    ("intelligence/laboratory-analysis.svg", 800, 500, "Laboratory Intelligence", "WADA accredited laboratory metadata"),
    ("intelligence/investigation-room.svg", 800, 500, "Investigation Operations", "Authorized case review workflow"),
    ("intelligence/network-intelligence.svg", 800, 500, "Network Relationship Graph", "Athlete & support staff entity connections"),
    ("intelligence/data-analysis.svg", 800, 500, "Data Operations Pipeline", "CSV dataset ingest & feature extraction"),

    # Sport-Specific Visuals
    ("athletes/athlete-running.svg", 800, 500, "Track & Field Intelligence", "Athletics discipline monitoring"),
    ("athletes/athlete-swimming.svg", 800, 500, "Swimming Intelligence", "Aquatics discipline monitoring"),
    ("athletes/athlete-cycling.svg", 800, 500, "Cycling Intelligence", "Velodrome & road stage monitoring"),
    ("athletes/athlete-weightlifting.svg", 800, 500, "Weightlifting Intelligence", "Power output variance analysis"),
    ("athletes/athlete-boxing.svg", 800, 500, "Boxing Intelligence", "Combat sports analytical indicators"),
    ("athletes/athlete-football.svg", 800, 500, "Football Intelligence", "Match play tracking analytics"),
    ("athletes/athlete-tennis.svg", 800, 500, "Tennis Intelligence", "Tournament baseline variance"),
    ("athletes/athlete-rowing.svg", 800, 500, "Rowing Intelligence", "Power consistency telemetry")
]

for filename, w, h, title, sub in ASSETS:
    create_svg(filename, w, h, title, sub)

print(f"Generated {len(ASSETS)} dark-emerald SVG visual assets across all asset folders.")
