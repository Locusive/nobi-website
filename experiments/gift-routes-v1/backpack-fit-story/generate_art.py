"""Draw original, text-free portrait artwork for the backpack fit Web Story."""

from pathlib import Path
from PIL import Image, ImageDraw


OUT = Path(__file__).parent
WIDTH, HEIGHT = 900, 1200
INK = "#183d48"
LIGHT = "#e8f0ee"
GOLD = "#edb953"


def bag(draw: ImageDraw.ImageDraw, shift=0):
    # Straps sit behind the main bag silhouette.
    draw.rounded_rectangle((282 + shift, 284, 356 + shift, 947), 35, fill="#416874")
    draw.rounded_rectangle((544 + shift, 284, 618 + shift, 947), 35, fill="#416874")
    draw.rounded_rectangle((322 + shift, 220, 578 + shift, 328), 48, fill=INK)
    draw.rounded_rectangle((249 + shift, 274, 651 + shift, 1001), 96, fill=INK)
    draw.rounded_rectangle((272 + shift, 301, 628 + shift, 593), 72, fill="#315866")
    draw.arc((299 + shift, 350, 601 + shift, 549), 190, 350, fill=GOLD, width=12)
    draw.rounded_rectangle((295 + shift, 665, 605 + shift, 897), 42, fill="#315866")
    draw.line((318 + shift, 701, 582 + shift, 701), fill=GOLD, width=12)


def scene(name: str, background: str, extras):
    im = Image.new("RGB", (WIDTH, HEIGHT), background)
    d = ImageDraw.Draw(im)
    d.ellipse((-260, 820, 540, 1620), fill="#ffffff")
    d.ellipse((610, -230, 1180, 340), fill="#ffffff")
    bag(d)
    extras(d)
    im.save(OUT / f"{name}.png", optimize=True)


def cover(d):
    d.ellipse((80, 105, 240, 265), fill=GOLD)
    d.rounded_rectangle((657, 823, 797, 951), 19, fill=GOLD)


def fit(d):
    d.rounded_rectangle((74, 345, 270, 756), 20, fill="#f8d88c", outline=INK, width=8)
    d.rounded_rectangle((96, 373, 248, 704), 9, fill="#f7f6eb", outline=INK, width=5)
    d.line((710, 349, 710, 903), fill=GOLD, width=12)
    for y in range(363, 904, 45):
        d.line((710, y, 746 if y % 90 else 770, y), fill=INK, width=6)


def weather(d):
    for x, y in ((139, 434), (731, 345), (117, 728), (745, 763)):
        d.polygon([(x, y - 53), (x - 34, y + 13), (x, y + 39), (x + 34, y + 13)], fill="#6da3ac")


def carry(d):
    d.rounded_rectangle((88, 723, 242, 848), 20, fill="#e9bc69", outline=INK, width=6)
    d.rounded_rectangle((685, 507, 775, 864), 35, fill="#7ab1b4", outline=INK, width=6)
    d.rounded_rectangle((702, 460, 758, 520), 10, fill=INK)


def finish(d):
    d.line((450, 298, 450, 984), fill=GOLD, width=24)
    d.polygon([(450, 381), (353, 267), (299, 338), (450, 434)], fill=GOLD)
    d.polygon([(450, 381), (547, 267), (601, 338), (450, 434)], fill=GOLD)


for name, color, extras in (
    ("cover", LIGHT, cover),
    ("fit", "#f2e7d8", fit),
    ("weather", "#dce9ed", weather),
    ("carry", "#f0e6d4", carry),
    ("finish", "#dce8e4", finish),
):
    scene(name, color, extras)
