# Draws docs/before-after.png from the real output of Code.gs on made-up rows.
import json, subprocess, pathlib
from PIL import Image, ImageDraw, ImageFont

rows = [
    [" a-101 ", "2026-11-03", "sara   KHAN", "Sara@Example.com ", "$1,200.50"],
    ["A-101", "2026-11-03", "Sara Khan", "sara@example.com", "1200.50"],
    ["A-102", "31/02/2026", "Omar Ali", "omar@example.com", "50"],
    ["A-103", "05/12/2026", "Lee Wong", "lee-at-example.com", "ten"],
    ["A-104", "05/12/2026", "mary-jane doe", "mj@example.com", "75"],
    ["A-105", "2026-12-06", "ali raza", "ALI@example.com", "$40.25"],
]
js = """const fs=require('fs'),vm=require('vm');const b={module:{exports:{}}};
vm.runInNewContext(fs.readFileSync('Code.gs','utf8'),b);const f=b.module.exports;
const r=f.cleanRows(JSON.parse(process.argv[1]));
console.log(JSON.stringify([r.clean,r.problems,f.monthlySummary(r.clean)]))"""
clean, problems, summary = json.loads(subprocess.check_output(["node", "-e", js, json.dumps(rows)]))

def font(size, bold=False):
    return ImageFont.truetype("C:/Windows/Fonts/" + ("arialbd.ttf" if bold else "arial.ttf"), size)

img = Image.new("RGB", (1200, 900), "white")
d = ImageDraw.Draw(img)

def table(y, title, header, data, widths, color):
    d.text((40, y), title, font=font(26, True), fill="#111111")
    y += 40
    for n, row in enumerate([header] + data):
        x = 40
        for cell, w in zip(row, widths):
            d.rectangle([x, y, x + w, y + 32], fill=color if n == 0 else "white", outline="#c8c8c8")
            d.text((x + 8, y + 6), str(cell), font=font(17, n == 0), fill="#111111")
            x += w
        y += 32
    return y + 24

head = ["Order ID", "Date", "Customer", "Email", "Amount"]
w = [130, 150, 220, 290, 130]
y = table(20, "Before: Orders tab (made-up data)", head, rows, w, "#ffe3b3")
y = table(y, "After: Clean tab", head, clean, w, "#cdeccd")
y = table(y, "Problems tab", ["Row", "Order ID", "Problem"], problems, [130, 150, 640], "#f7c9c9")
y = table(y, "Summary tab", ["Month", "Orders", "Total"], summary, [130, 150, 220], "#cfe0f7")
pathlib.Path("docs").mkdir(exist_ok=True)
img.crop((0, 0, 1200, y)).save("docs/before-after.png")
