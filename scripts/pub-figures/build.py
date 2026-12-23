#!/usr/bin/env python3
"""Build adaptive light & dark transparent publication thumbnails.

Reads reproducible SVG diagrams and original empirical plot PNGs from
`scripts/pub-figures/sources/` and writes paired `<key>.png` and
`<key>-dark.png` assets (1280x800 RGBA) into `src/assets/pubs/`.

Requirements: python3 with numpy + Pillow, plus `rsvg-convert` (librsvg).
Usage: python3 scripts/pub-figures/build.py
"""
from pathlib import Path
import shutil
import subprocess
import tempfile
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SRC_DIR = Path(__file__).resolve().parent / "sources"
OUT_DIR = ROOT / "src" / "assets" / "pubs"
TALKS_OUT_DIR = ROOT / "src" / "assets" / "talks"

# Strict 60-30-10 cobalt palette token mapping (Light -> Dark)
DARK_SWAP = [
    ("#fdfcfa", "#111419"),
    ("#ffffff", "#111419"),
    ("#f6f4ef", "#1a2029"),
    ("#f0eee9", "#212834"),
    ("#e6eef5", "#162c44"),
    ("#dce9f4", "#1b3654"),
    ("#e2e6eb", "#242c37"),
    ("#003a66", "#9ac9f4"),
    ("#00508c", "#6eb4f0"),
    ("#1f2429", "#e8eae6"),
    ("#57606a", "#9ca5b0"),
    ("#9ca5b0", "#6f7a87"),
]

SVG_KEYS = [
    "botello_toward_2025",
    "llinas_assessing_2023_msvscc",
    "llinas_exploratory_2026",
    "llinas_assessing_2023_sbp",
    "llinas_aidriven_2024",
]

TALK_SVG_KEYS = [
    "wsdl-research-expo-2026",
]


def svg_to_dark(svg_text: str) -> str:
    """Map light-mode SVG tokens to dark-mode tokens, keeping solid-cobalt labels crisp."""
    svg_text = svg_text.replace(
        "fill: #00508c; stroke: #003a66;",
        "fill: #245c91; stroke: #6eb4f0;",
    )
    svg_text = svg_text.replace(
        ".lbl-white { fill: #fdfcfa;", ".lbl-white { fill: #f5f8fb;"
    )
    svg_text = svg_text.replace(
        ".lbl-white-sm { fill: #dce9f4;", ".lbl-white-sm { fill: #c6def4;"
    )
    svg_text = svg_text.replace(
        ".g-rot-txt { font-size: 34px; font-weight: 600; fill: #fdfcfa;",
        ".g-rot-txt { font-size: 34px; font-weight: 600; fill: #f5f8fb;",
    )
    svg_text = svg_text.replace(
        ".g-rot-sub { font-size: 24px; font-weight: 600; fill: #fdfcfa;",
        ".g-rot-sub { font-size: 24px; font-weight: 600; fill: #f5f8fb;",
    )
    svg_text = svg_text.replace(
        ".g-rot-ang { font-size: 21px; font-weight: 500; fill: #dce9f4;",
        ".g-rot-ang { font-size: 21px; font-weight: 500; fill: #c6def4;",
    )
    svg_text = svg_text.replace('stroke="#dce9f4"', 'stroke="__KEEP_WHITE_STROKE__"')
    svg_text = svg_text.replace('fill="#dce9f4"', 'fill="__KEEP_WHITE_FILL__"')
    svg_text = svg_text.replace(
        ".badge-inv { fill: #dce9f4; }",
        ".badge-inv { fill: __KEEP_BADGE_INV__; }",
    )
    svg_text = svg_text.replace(
        ".badge-txt-inv { fill: #003a66;",
        ".badge-txt-inv { fill: __KEEP_BADGE_TXT_INV__;",
    )

    # Two-pass swap prevents chained collisions across overlapping hex codes.
    tokens = {}
    out = svg_text
    for i, (src, dst) in enumerate(DARK_SWAP):
        placeholder = f"__TOK_{i}__"
        out = out.replace(src, placeholder)
        tokens[placeholder] = dst
    for placeholder, dst in tokens.items():
        out = out.replace(placeholder, dst)

    out = out.replace("__KEEP_WHITE_STROKE__", "#dce9f4")
    out = out.replace("__KEEP_WHITE_FILL__", "#dce9f4")
    out = out.replace("__KEEP_BADGE_INV__", "#dce9f4")
    out = out.replace("__KEEP_BADGE_TXT_INV__", "#162c44")
    return out


def build_svgs() -> None:
    if not shutil.which("rsvg-convert"):
        raise SystemExit("Missing required tool: rsvg-convert (install librsvg)")

    jobs = [
        (SRC_DIR / f"{key}.svg", OUT_DIR, key, "SVG")
        for key in SVG_KEYS
    ] + [
        (SRC_DIR / "talks" / f"{key}.svg", TALKS_OUT_DIR, key, "TALK")
        for key in TALK_SVG_KEYS
    ]

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for src_path, out_dir, key, label in jobs:
            out_dir.mkdir(parents=True, exist_ok=True)
            light_svg = src_path.read_text(encoding="utf-8")
            light_svg_clean = (
                light_svg.replace("fill: #ffffff;", "fill: #fdfcfa;")
                .replace('fill="#ffffff"', 'fill="#fdfcfa"')
            )
            dark_svg = svg_to_dark(light_svg)

            light_path = tmp_dir / f"{key}.svg"
            dark_path = tmp_dir / f"{key}-dark.svg"
            light_path.write_text(light_svg_clean, encoding="utf-8")
            dark_path.write_text(dark_svg, encoding="utf-8")

            subprocess.run(
                ["rsvg-convert", "-w", "1280", "-h", "800", str(light_path), "-o", str(out_dir / f"{key}.png")],
                check=True,
            )
            subprocess.run(
                ["rsvg-convert", "-w", "1280", "-h", "800", str(dark_path), "-o", str(out_dir / f"{key}-dark.png")],
                check=True,
            )
            print(f"{label:4s} OK: {key}")


def interp_ramp(t: np.ndarray, stops_t: np.ndarray, stops_rgb: np.ndarray) -> np.ndarray:
    out = np.zeros(t.shape + (3,), dtype=np.float32)
    for ch in range(3):
        out[..., ch] = np.interp(t, stops_t, stops_rgb[:, ch])
    return out


def build_bibliometric() -> None:
    """Remap cyan-green R choropleth onto cobalt sequential ramps (pixel-exact data)."""
    img = np.array(Image.open(SRC_DIR / "llinas_bibliometric_2025.png").convert("RGB"), dtype=np.float32)
    c0 = np.array([151.0, 255.0, 252.0])
    c1 = np.array([0.0, 127.0, 0.0])
    v = c1 - c0
    v_norm2 = np.dot(v, v)
    t = np.clip(np.sum((img - c0) * v, axis=2) / v_norm2, 0.0, 1.0)
    proj = c0 + t[..., None] * v
    dist = np.linalg.norm(img - proj, axis=2)
    sat = img.max(axis=2) - img.min(axis=2)
    lum = img.mean(axis=2)

    mask_color = (sat > 14) & (dist < 48)
    aa_mask = (~mask_color) & (sat > 5) & (img[..., 1] > img[..., 0] + 5) & (lum > 185)
    is_neutral = (~mask_color) & (~aa_mask)

    stops_t = np.array([0.0, 0.25, 0.50, 0.75, 1.0])
    light_stops = np.array([
        [229.0, 238.0, 246.0],  # #e5eef6
        [181.0, 208.0, 231.0],  # #b5d0e7
        [114.0, 160.0, 198.0],  # #72a0c6
        [41.0,  111.0, 166.0],  # #296fa6
        [0.0,   58.0,  102.0],  # #003a66
    ])
    dark_stops = np.array([
        [34.0,  52.0,  72.0],   # #223448
        [43.0,  76.0,  108.0],  # #2b4c6c
        [56.0,  112.0, 162.0],  # #3870a2
        [88.0,  156.0, 217.0],  # #589cd9
        [158.0, 206.0, 248.0],  # #9ecef8
    ])

    for mode, stops, ink_rgb in [
        ("light", light_stops, np.array([31.0, 36.0, 41.0])),
        ("dark", dark_stops, np.array([218.0, 224.0, 230.0])),
    ]:
        rgba = np.zeros((img.shape[0], img.shape[1], 4), dtype=np.float32)
        mapped = interp_ramp(t, stops_t, stops)
        rgba[mask_color, :3] = mapped[mask_color]
        rgba[mask_color, 3] = 255.0

        alpha_aa = np.clip(sat / 104.0, 0.0, 1.0)
        rgba[aa_mask, :3] = mapped[aa_mask]
        rgba[aa_mask, 3] = alpha_aa[aa_mask] * 255.0

        neutral_a = np.clip((250.0 - lum) / 220.0, 0.0, 1.0)
        rgba[is_neutral, :3] = ink_rgb
        rgba[is_neutral, 3] = neutral_a[is_neutral] * 255.0

        # Erase Natural Earth "1:110m small scale" annotation without touching Antarctica.
        rgba[592:614, 111:274] = 0.0
        suffix = "" if mode == "light" else "-dark"
        Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA").save(
            OUT_DIR / f"llinas_bibliometric_2025{suffix}.png"
        )
    print("MAP  OK: llinas_bibliometric_2025")


def build_modeling() -> None:
    """Remap 5-tier RIF heatmap onto cobalt ramps while flipping cell digit contrast."""
    img = np.array(Image.open(SRC_DIR / "llinas_modeling_2026.png").convert("RGB"), dtype=np.float32)
    h, w, _ = img.shape
    lum = img.mean(axis=2)

    src_cats = [
        np.array([189.0, 215.0, 231.0]),  # 1. Stable = 1
        np.array([107.0, 174.0, 214.0]),  # 2. Moderate (1-3]
        np.array([253.0, 208.0, 162.0]),  # 3. Significant (3-6]
        np.array([241.0, 105.0, 19.0]),   # 4. Critical (6-9]
        np.array([215.0, 48.0,  31.0]),   # 5. Dominant >9
    ]
    light_cats = [
        (np.array([232.0, 240.0, 247.0]), np.array([31.0, 36.0, 41.0])),
        (np.array([188.0, 214.0, 235.0]), np.array([16.0, 38.0, 62.0])),
        (np.array([123.0, 168.0, 207.0]), np.array([14.0, 32.0, 52.0])),
        (np.array([39.0,  106.0, 160.0]), np.array([253.0, 252.0, 250.0])),
        (np.array([0.0,   61.0,  107.0]), np.array([253.0, 252.0, 250.0])),
    ]
    dark_cats = [
        (np.array([29.0,  40.0,  55.0]),  np.array([215.0, 224.0, 233.0])),
        (np.array([37.0,  67.0,  98.0]),  np.array([232.0, 238.0, 244.0])),
        (np.array([50.0,  105.0, 155.0]), np.array([245.0, 248.0, 251.0])),
        (np.array([86.0,  154.0, 215.0]), np.array([14.0,  22.0,  32.0])),
        (np.array([163.0, 208.0, 247.0]), np.array([14.0,  22.0,  32.0])),
    ]

    sat = img.max(axis=2) - img.min(axis=2)
    dists = np.stack([np.linalg.norm(img - c, axis=2) for c in src_cats], axis=2)
    min_d = dists.min(axis=2)
    cat_idx = dists.argmin(axis=2)
    # Require chromaticity so neutral anti-aliased grey text never false-matches pale category 0.
    pure_mask = (min_d < 34) & (sat > 20)

    cat_map = np.full((h, w), -1, dtype=np.int16)
    cat_map[pure_mask] = cat_idx[pure_mask]

    best_k = cat_map.copy()
    best_alpha = np.zeros((h, w), dtype=np.float32)
    on_tile = np.zeros((h, w), dtype=bool)
    for k, ck in enumerate(src_cats):
        m_u8 = (cat_map == k).astype(np.uint8) * 255
        dil = np.array(Image.fromarray(m_u8).filter(ImageFilter.MaxFilter(7)))
        closed = np.array(Image.fromarray(dil).filter(ImageFilter.MinFilter(7))) > 127
        dil2 = np.array(Image.fromarray(m_u8).filter(ImageFilter.MaxFilter(11)))
        closed2 = np.array(Image.fromarray(dil2).filter(ImageFilter.MinFilter(11))) > 127
        inside_k = closed | closed2
        on_tile |= inside_k
        digit_mask = inside_k & (~pure_mask)
        best_k[digit_mask] = k
        u = np.clip(np.sum(img * ck, axis=2) / np.dot(ck, ck), 0.0, 1.0)
        best_alpha[digit_mask] = 1.0 - u[digit_mask]

    for mode, palette, page_ink in [
        ("light", light_cats, np.array([31.0, 36.0, 41.0])),
        ("dark", dark_cats, np.array([232.0, 234.0, 230.0])),
    ]:
        rgba = np.zeros((h, w, 4), dtype=np.float32)
        outside = ~on_tile
        out_a = np.clip((248.0 - lum) / 215.0, 0.0, 1.0)
        rgba[outside, :3] = page_ink
        rgba[outside, 3] = out_a[outside] * 255.0

        for k, (fill_rgb, txt_rgb) in enumerate(palette):
            mk = on_tile & (best_k == k)
            rgba[mk, :3] = fill_rgb
            rgba[mk, 3] = 255.0
            tk = mk & (~pure_mask)
            a_t = np.clip((best_alpha[tk] - 0.06) / 0.72, 0.0, 1.0)
            rgba[tk, :3] = (1.0 - a_t[:, None]) * fill_rgb + a_t[:, None] * txt_rgb

        suffix = "" if mode == "light" else "-dark"
        Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA").save(
            OUT_DIR / f"llinas_modeling_2026{suffix}.png"
        )
    print("HEAT OK: llinas_modeling_2026")


def build_martinez() -> None:
    """Render NetLogo WSC 2024 Figure 6 as a crisp light/dark SVG from Table 3 (p. 9 / 674).

    Verified verbatim against the published PDF (doi:10.1109/WSC63780.2024.10838967):
    - Unified 0.0-1.0 y-axis across Interface and Code panels.
    - Redundant CVD-safe encodings: color + marker shape + dash pattern.
    """
    if not shutil.which("rsvg-convert"):
        raise SystemExit("Missing required tool: rsvg-convert (install librsvg)")

    interface_labels = ["0-shot", "1-shot", "2-shot", "3-shot"]
    interface_data = {
        "bleu":    [0.000, 0.804, 0.886, 0.928],
        "exec":    [0.000, 0.142, 0.714, 0.714],
        "correct": [0.000, 0.824, 0.905, 0.958],
    }
    code_labels = ["0-shot", "1-shot", "2-shot", "3-shot", "RAG\n3-shot"]
    code_data = {
        "bleu":    [0.406, 0.482, 0.469, 0.622, 0.437],
        "exec":    [0.250, 0.438, 0.500, 0.625, 0.313],
        "correct": [0.571, 0.791, 0.748, 0.826, 0.518],
    }

    # Layout filling ~85% of 1280x800 canvas (eliminating the original ~40% vertical margin)
    y_top, y_bot = 218.0, 672.0
    plot_h = y_bot - y_top
    p1_x0, p1_x1 = 148.0, 586.0
    p2_x0, p2_x1 = 682.0, 1216.0
    pad_x = 36.0

    def map_y(val: float) -> float:
        return y_bot - val * plot_h

    def map_xs(n: int, x0: float, x1: float) -> list[float]:
        lo, hi = x0 + pad_x, x1 - pad_x
        return [lo + i * (hi - lo) / (n - 1) for i in range(n)]

    def marker(kind: str, cx: float, cy: float, color: str, stroke_bg: str) -> str:
        if kind == "bleu":
            return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="9.5" fill="{color}" stroke="{stroke_bg}" stroke-width="2"/>'
        if kind == "exec":
            return f'<rect x="{cx - 8.5:.1f}" y="{cy - 8.5:.1f}" width="17" height="17" rx="2" fill="{color}" stroke="{stroke_bg}" stroke-width="2"/>'
        # diamond for correct elements
        pts = f"{cx:.1f},{cy - 11:.1f} {cx + 11:.1f},{cy:.1f} {cx:.1f},{cy + 11:.1f} {cx - 11:.1f},{cy:.1f}"
        return f'<polygon points="{pts}" fill="{color}" stroke="{stroke_bg}" stroke-width="2"/>'

    palettes = [
        (
            "light",
            {
                "bg": "#fdfcfa",
                "ink": "#1f2429",
                "muted": "#57606a",
                "grid": "#e2ded5",
                "panel_bg": "#f6f4ef",
                "bleu": "#00508c",
                "exec": "#1f2429",
                "correct": "#6d8094",
            },
        ),
        (
            "dark",
            {
                "bg": "#111419",
                "ink": "#e8eae6",
                "muted": "#9ca5b0",
                "grid": "#2a313b",
                "panel_bg": "#161c24",
                "bleu": "#6eb4f0",
                "exec": "#e8eae6",
                "correct": "#8ea2b6",
            },
        ),
    ]

    dash_for = {
        "bleu": "",
        "exec": ' stroke-dasharray="13 7"',
        "correct": ' stroke-dasharray="4 6"',
    }

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for mode, p in palettes:
            parts = [
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">',
                "<defs><style>",
                'text { font-family: "IBM Plex Sans", "Helvetica Neue", Helvetica, Arial, sans-serif; font-variant-numeric: tabular-nums; }',
                f'.eyebrow {{ fill: {p["muted"]}; font-weight: 600; font-size: 20px; letter-spacing: 0.04em; }}',
                f'.ptitle {{ fill: {p["ink"]}; font-weight: 700; font-size: 28px; }}',
                f'.tick {{ fill: {p["muted"]}; font-weight: 500; font-size: 21px; }}',
                f'.xtick {{ fill: {p["ink"]}; font-weight: 500; font-size: 21px; }}',
                f'.axlbl {{ fill: {p["ink"]}; font-weight: 600; font-size: 23px; }}',
                f'.leg {{ fill: {p["ink"]}; font-weight: 600; font-size: 22px; }}',
                "</style></defs>",
                f'<text x="640" y="54" text-anchor="middle" class="eyebrow">NETLOGO EVALUATION &#x00B7; TABLE 3 (0.0&#x2013;1.0 UNIFIED SCALE)</text>',
                # Clean top legend bar (no drop shadow)
                f'<rect x="148" y="76" width="1068" height="62" rx="10" fill="{p["panel_bg"]}" stroke="{p["grid"]}" stroke-width="2"/>',
            ]

            # Legend entries
            legend_items = [
                (218.0, "bleu", "BLEU"),
                (418.0, "exec", "Avg. executability"),
                (760.0, "correct", "Correct elements (proportion)"),
            ]
            for lx, key, text in legend_items:
                parts.append(
                    f'<line x1="{lx:.1f}" y1="107" x2="{lx + 58:.1f}" y2="107" stroke="{p[key]}" stroke-width="4.5" stroke-linecap="round"{dash_for[key]}/>'
                )
                parts.append(marker(key, lx + 29.0, 107.0, p[key], p["panel_bg"]))
                parts.append(f'<text x="{lx + 72:.1f}" y="114.5" class="leg">{text}</text>')

            # Render both panels
            panels = [
                ("Interface", p1_x0, p1_x1, interface_labels, interface_data, True),
                ("Code", p2_x0, p2_x1, code_labels, code_data, False),
            ]
            for title, x0, x1, labels, data, show_ylabel in panels:
                cx_mid = (x0 + x1) / 2.0
                parts.append(f'<text x="{cx_mid:.1f}" y="192" text-anchor="middle" class="ptitle">{title}</text>')
                # Horizontal gridlines & frame
                for tv in [0.0, 0.25, 0.50, 0.75, 1.0]:
                    gy = map_y(tv)
                    if 0.0 < tv < 1.0:
                        parts.append(
                            f'<line x1="{x0:.1f}" y1="{gy:.1f}" x2="{x1:.1f}" y2="{gy:.1f}" stroke="{p["grid"]}" stroke-width="2" stroke-dasharray="6 6"/>'
                        )
                    if show_ylabel:
                        parts.append(
                            f'<line x1="{x0 - 8:.1f}" y1="{gy:.1f}" x2="{x0:.1f}" y2="{gy:.1f}" stroke="{p["ink"]}" stroke-width="2.4"/>'
                        )
                        parts.append(
                            f'<text x="{x0 - 16:.1f}" y="{gy + 7:.1f}" text-anchor="end" class="tick">{tv:.2f}</text>'
                        )
                parts.append(
                    f'<rect x="{x0:.1f}" y="{y_top:.1f}" width="{x1 - x0:.1f}" height="{plot_h:.1f}" fill="none" stroke="{p["ink"]}" stroke-width="2.6"/>'
                )

                xs = map_xs(len(labels), x0, x1)
                for xv, lbl in zip(xs, labels):
                    parts.append(
                        f'<line x1="{xv:.1f}" y1="{y_bot:.1f}" x2="{xv:.1f}" y2="{y_bot + 8:.1f}" stroke="{p["ink"]}" stroke-width="2.2"/>'
                    )
                    lines = lbl.split("\n")
                    for li, ln in enumerate(lines):
                        parts.append(
                            f'<text x="{xv:.1f}" y="{y_bot + 36 + li * 25:.1f}" text-anchor="middle" class="xtick">{ln}</text>'
                        )

                # Draw lines first (back to front: correct, exec, bleu — keeping diamonds/circles crisp on top)
                for key in ["correct", "exec", "bleu"]:
                    pts = " ".join(f"{xv:.1f},{map_y(v):.1f}" for xv, v in zip(xs, data[key]))
                    parts.append(
                        f'<polyline points="{pts}" fill="none" stroke="{p[key]}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"{dash_for[key]}/>'
                    )
                for key in ["exec", "bleu", "correct"]:
                    for xv, v in zip(xs, data[key]):
                        parts.append(marker(key, xv, map_y(v), p[key], p["bg"]))

            # Axis labels
            y_mid = (y_top + y_bot) / 2.0
            parts.append(
                f'<text x="48" y="{y_mid:.1f}" text-anchor="middle" class="axlbl" transform="rotate(-90 48 {y_mid:.1f})">Score</text>'
            )
            parts.append(
                f'<text x="{(p1_x0 + p2_x1) / 2.0:.1f}" y="766" text-anchor="middle" class="axlbl">Learning technique</text>'
            )
            parts.append("</svg>")

            svg_path = tmp_dir / f"martinez_{mode}.svg"
            svg_path.write_text("\n".join(parts), encoding="utf-8")
            suffix = "" if mode == "light" else "-dark"
            subprocess.run(
                ["rsvg-convert", "-w", "1280", "-h", "800", str(svg_path), "-o", str(OUT_DIR / f"martinez_enhancing_2024{suffix}.png")],
                check=True,
            )
    print("SVG  OK: martinez_enhancing_2024 (Table 3)")


def build_exploring() -> None:
    """Remap ggplot2 teal bars and brown line onto cobalt bars and ink line."""
    img = np.array(Image.open(SRC_DIR / "llinas_exploring_2026.png").convert("RGB"), dtype=np.float32)
    h, w, _ = img.shape
    sat = img.max(axis=2) - img.min(axis=2)
    lum = img.mean(axis=2)

    c_bar = np.array([88.0, 144.0, 147.0])
    c_line = np.array([138.0, 114.0, 84.0])
    white = np.array([255.0, 255.0, 255.0])

    def ray_dist_alpha(target: np.ndarray):
        seg = target - white
        t = np.clip(np.sum((img - white) * seg, axis=2) / np.dot(seg, seg), 0.0, 1.0)
        d = np.linalg.norm(img - (white + t[..., None] * seg), axis=2)
        return d, t

    d_bar, a_bar = ray_dist_alpha(c_bar)
    d_line, a_line = ray_dist_alpha(c_line)

    is_bar = (sat > 10) & (img[..., 2] > img[..., 0] + 6) & (d_bar < d_line)
    is_line = (sat > 10) & (img[..., 0] > img[..., 2] + 6) & (d_line < 52)
    is_line |= np.linalg.norm(img - c_line, axis=2) < 38
    is_bar &= ~is_line

    in_strip = np.zeros((h, w), dtype=bool)
    in_strip[62:114, 151:1222] = True
    is_strip_bg = in_strip & (lum > 195) & (lum < 235) & (sat < 12)

    for mode, bar_rgb, line_rgb, ink_rgb, strip_rgb in [
        (
            "light",
            np.array([72.0,  132.0, 182.0]),
            np.array([25.0,  34.0,  46.0]),
            np.array([31.0,  36.0,  41.0]),
            np.array([240.0, 238.0, 233.0]),
        ),
        (
            "dark",
            np.array([72.0,  132.0, 186.0]),
            np.array([232.0, 236.0, 240.0]),
            np.array([224.0, 228.0, 232.0]),
            np.array([29.0,  35.0,  43.0]),
        ),
    ]:
        rgba = np.zeros((h, w, 4), dtype=np.float32)

        neutral = (~is_bar) & (~is_line) & (~is_strip_bg)
        is_grid = neutral & (lum > 210) & (lum < 248) & (~in_strip)
        neutral_a = np.clip((248.0 - lum) / 215.0, 0.0, 1.0)
        rgba[neutral, :3] = ink_rgb
        rgba[neutral, 3] = neutral_a[neutral] * 255.0
        if mode == "dark":
            # Original ggplot2 gridlines sit around lum ~237 (~5% alpha); lift to ~11% so they remain visible on #111419.
            rgba[is_grid, 3] = np.clip(rgba[is_grid, 3] * 2.2, 0.0, 255.0)

        rgba[is_strip_bg, :3] = strip_rgb
        rgba[is_strip_bg, 3] = 255.0

        rgba[is_bar, :3] = bar_rgb
        rgba[is_bar, 3] = np.clip(a_bar[is_bar] * 1.12, 0.0, 1.0) * 255.0

        rgba[is_line, :3] = line_rgb
        line_a = np.maximum(
            a_line, np.clip(1.0 - np.linalg.norm(img - c_line, axis=2) / 48.0, 0.0, 1.0)
        )
        rgba[is_line, 3] = np.clip(line_a[is_line] * 1.25, 0.0, 1.0) * 255.0

        # Theme-neutral caption "(line is mean of citations per year)" stays accurate
        # on both light and dark backgrounds (a dark line would vanish on #111419).
        strip_svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" width="1071" height="52" viewBox="0 0 1071 52">'
            f'<rect x="0" y="0" width="1071" height="52" fill="rgb({int(strip_rgb[0])},{int(strip_rgb[1])},{int(strip_rgb[2])})"/>'
            '<text x="535.5" y="34" text-anchor="middle" '
            'font-family="Helvetica Neue, Helvetica, IBM Plex Sans, Arial, sans-serif" '
            'font-size="27.5" font-weight="400" '
            f'fill="rgb({int(ink_rgb[0])},{int(ink_rgb[1])},{int(ink_rgb[2])})">'
            'Distribution of documents by year (line is mean of citations per year)'
            '</text></svg>'
        )
        with tempfile.TemporaryDirectory() as tmp:
            svg_p = Path(tmp) / "strip.svg"
            png_p = Path(tmp) / "strip.png"
            svg_p.write_text(strip_svg, encoding="utf-8")
            subprocess.run(["rsvg-convert", "-w", "1071", "-h", "52", str(svg_p), "-o", str(png_p)], check=True)
            strip_arr = np.array(Image.open(png_p).convert("RGBA"), dtype=np.float32)
        rgba[62:114, 151:1222] = strip_arr

        suffix = "" if mode == "light" else "-dark"
        Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA").save(
            OUT_DIR / f"llinas_exploring_2026{suffix}.png"
        )
    print("BAR  OK: llinas_exploring_2026")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    build_svgs()
    build_bibliometric()
    build_modeling()
    build_martinez()
    build_exploring()
    print(f"Done: wrote 9 light/dark pairs to {OUT_DIR}")


if __name__ == "__main__":
    main()
