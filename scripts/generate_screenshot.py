#!/usr/bin/env python3
"""Generate a crisp 1280x800 Chrome Web Store screenshot for MapPulse."""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "store" / "screenshot-1280x800.png"


def load_font(size: int, bold: bool = False):
    candidates = (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    )
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGB", (1280, 800), "#0b1120")
    draw = ImageDraw.Draw(img)

    f_h1 = load_font(28, bold=True)
    f_h2 = load_font(21, bold=True)
    f_body = load_font(17)
    f_small = load_font(14)
    f_bold = load_font(16, bold=True)

    # Top browser chrome bar
    draw.rectangle([(0, 0), (1280, 56)], fill="#1e293b")
    draw.rounded_rectangle([(24, 12), (830, 44)], radius=8, fill="#0f172a", outline="#334155")
    draw.text((40, 19), "https://www.google.com/maps/place/Summit+Pressure+Washing", fill="#94a3b8", font=f_small)
    draw.rounded_rectangle([(860, 12), (1256, 44)], radius=8, fill="#1e1b4b", outline="#f97316")
    draw.text((878, 19), "MapPulse Side Panel — Active", fill="#fdba74", font=f_small)

    # Left pane: Google Maps Listing Mockup (0..840)
    draw.rounded_rectangle([(24, 78), (828, 774)], radius=14, fill="#111827", outline="#334155", width=2)
    draw.rectangle([(24, 78), (828, 220)], fill="#1e293b")
    draw.text((48, 108), "Summit Pressure Washing", fill="#f8fafc", font=f_h1)
    draw.text((48, 152), "4.2 ★★★★☆  (48 reviews) · Pressure Washing Service · Austin, TX", fill="#fbbf24", font=f_body)
    draw.text((48, 182), "Phone: (512) 555-0199  ·  Website: None listed", fill="#cbd5e1", font=f_body)

    # Highlighted review card
    draw.text((48, 248), "Customer Reviews (Sorted by Lowest)", fill="#94a3b8", font=f_bold)
    draw.rounded_rectangle([(48, 282), (804, 428)], radius=10, fill="#1f1629", outline="#f97316", width=2)
    draw.text((68, 300), "★☆☆☆☆  2 days ago", fill="#fb923c", font=f_bold)
    draw.text(
        (68, 332),
        "\"Great work once they finally show up, but I called twice on Tuesday,",
        fill="#f8fafc",
        font=f_body,
    )
    draw.text(
        (68, 358),
        "went straight to voicemail, and never called back. Had to hire someone else.\"",
        fill="#f8fafc",
        font=f_body,
    )
    draw.rounded_rectangle([(68, 392), (320, 418)], radius=6, fill="#7c2d12")
    draw.text((78, 396), "Detected: Missed-Call Pain Signal", fill="#fdba74", font=f_small)

    # Second review
    draw.rounded_rectangle([(48, 450), (804, 570)], radius=10, fill="#0f172a", outline="#334155")
    draw.text((68, 468), "★★★★★  2 weeks ago", fill="#22c55e", font=f_bold)
    draw.text((68, 500), "\"Driveway and patio look brand new. Fair price and fast cleanup.\"", fill="#cbd5e1", font=f_body)

    # Bottom summary strip
    draw.rounded_rectangle([(48, 600), (804, 744)], radius=10, fill="#0f172a", outline="#334155")
    draw.text((68, 622), "Why Local Agencies & Trades Use MapPulse:", fill="#38bdf8", font=f_h2)
    draw.text((68, 658), "• Instantly spots missed-call complaints, rating gaps, and missing websites", fill="#cbd5e1", font=f_body)
    draw.text((68, 688), "• Exports clean CSVs ready for CRM or cold outreach in 1 click", fill="#cbd5e1", font=f_body)

    # Right pane: MapPulse Side Panel Mockup (856..1256)
    draw.rounded_rectangle([(856, 78), (1256, 774)], radius=14, fill="#0f0d24", outline="#4338ca", width=2)
    draw.text((880, 102), "MapPulse", fill="#f8fafc", font=f_h1)
    draw.text((880, 138), "Local Business Audit & Lead Clipper", fill="#a5b4fc", font=f_small)
    draw.rounded_rectangle([(1134, 104), (1236, 132)], radius=12, fill="#431407", outline="#f97316")
    draw.text((1148, 110), "1 / 15 Free", fill="#fdba74", font=f_small)

    # Primary CTA
    draw.rounded_rectangle([(880, 174), (1232, 214)], radius=8, fill="#f97316")
    draw.text((956, 184), "+ Audit & Clip Listing", fill="#1f0a00", font=f_bold)

    # Toolbar
    draw.rounded_rectangle([(880, 228), (1016, 260)], radius=6, fill="#24204a", outline="#3b356e")
    draw.text((894, 236), "All Leads  ▾", fill="#f8fafc", font=f_small)
    draw.rounded_rectangle([(1026, 228), (1126, 260)], radius=6, fill="#24204a", outline="#3b356e")
    draw.text((1038, 236), "Export CSV", fill="#f8fafc", font=f_small)
    draw.rounded_rectangle([(1134, 228), (1232, 260)], radius=6, fill="#24204a", outline="#3b356e")
    draw.text((1150, 236), "Copy MD", fill="#f8fafc", font=f_small)

    # Audited Lead Card 1
    draw.rounded_rectangle([(880, 280), (1232, 490)], radius=10, fill="#171433", outline="#f97316", width=2)
    draw.text((898, 296), "Summit Pressure Washing", fill="#f8fafc", font=f_bold)
    draw.rounded_rectangle([(1140, 294), (1216, 318)], radius=6, fill="#431407")
    draw.text((1148, 298), "100/100", fill="#fdba74", font=f_small)
    draw.text((898, 326), "4.2★ · (512) 555-0199 · No Website", fill="#a5b4fc", font=f_small)

    # Tags
    draw.rounded_rectangle([(898, 354), (1014, 376)], radius=4, fill="#052e16")
    draw.text((905, 357), "Missed-Call Pain", fill="#86efac", font=f_small)
    draw.rounded_rectangle([(1022, 354), (1112, 376)], radius=4, fill="#052e16")
    draw.text((1029, 357), "No Website", fill="#86efac", font=f_small)
    draw.rounded_rectangle([(1120, 354), (1212, 376)], radius=4, fill="#052e16")
    draw.text((1127, 357), "Low Reviews", fill="#86efac", font=f_small)

    draw.text((898, 392), "\"...went to voicemail, never called back...\"", fill="#cbd5e1", font=f_small)
    draw.rounded_rectangle([(898, 434), (990, 464)], radius=6, fill="#24204a", outline="#3b356e")
    draw.text((912, 441), "new  ▾", fill="#f8fafc", font=f_small)

    # Audited Lead Card 2
    draw.rounded_rectangle([(880, 506), (1232, 650)], radius=10, fill="#171433", outline="#3b356e")
    draw.text((898, 522), "Oak Creek Handyman", fill="#f8fafc", font=f_bold)
    draw.rounded_rectangle([(1146, 520), (1216, 544)], radius=6, fill="#431407")
    draw.text((1156, 524), "80/100", fill="#fdba74", font=f_small)
    draw.text((898, 552), "4.1★ · (813) 555-0198 · oakcreek.com", fill="#a5b4fc", font=f_small)
    draw.rounded_rectangle([(898, 580), (1014, 602)], radius=4, fill="#052e16")
    draw.text((905, 583), "Missed-Call Pain", fill="#86efac", font=f_small)
    draw.rounded_rectangle([(1022, 580), (1112, 602)], radius=4, fill="#052e16")
    draw.text((1029, 583), "Rating Gap", fill="#86efac", font=f_small)

    # Footer
    draw.text((880, 684), "100% Local Storage · Zero Background Scraping", fill="#a5b4fc", font=f_small)
    draw.rounded_rectangle([(880, 712), (1106, 746)], radius=6, fill="#24204a", outline="#3b356e")
    draw.text((894, 721), "Pro Key (MP-PRO-...)", fill="#94a3b8", font=f_small)
    draw.rounded_rectangle([(1116, 712), (1232, 746)], radius=6, fill="#24204a", outline="#3b356e")
    draw.text((1134, 721), "Unlock Pro", fill="#f8fafc", font=f_small)

    img.save(OUT_PATH, format="PNG")
    print(f"Created {OUT_PATH} ({img.size[0]}x{img.size[1]})")


if __name__ == "__main__":
    main()
