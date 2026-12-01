"""Token Usage Overlay v3 - Windows desktop floating window.
AUTO-TRACKING, NO PASTE NEEDED:
- Just use your AI normally. When you copy anything (Ctrl+C) that looks like
  a long chat/message, this window auto-updates from the clipboard.
  You do NOT need to press Paste.
- Or use + / - to bump the count as you chat, no copy needed at all.
- Always on top, draggable, small like the Muse Call button.
- Works for Muse, ChatGPT, Claude, Gemini, Grok, etc.
- No API key, no internet, no chat upload. Clipboard is read locally only.
"""
import tkinter as tk
from tkinter import ttk
import json, os, re

LIMITS = {"Muse": 350000, "ChatGPT": 128000, "Claude": 200000, "Gemini": 1000000, "Grok": 131072, "Copilot": 128000, "Perplexity": 128000, "DeepSeek": 128000, "Ollama / Qwen": 32768, "Other AI": 128000}
SAVE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "token-overlay-settings.json")

def estimate_tokens(text):
    if not text: return 0
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean: return 0
    return round(((len(clean) / 4) + (len(clean.split(" ")) * 1.33)) / 2)

class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Tokens"); self.geometry("240x185+1200+80")
        self.attributes("-topmost", True); self.overrideredirect(True); self.configure(bg="#111827")
        self.ai, self.limit, self.tokens = "Muse", 350000, 0
        self.last_clip = ""; self.auto = tk.BooleanVar(value=True)
        try: self.load()
        except Exception: pass
        self.build(); self.update_display(); self.after(1000, self.poll_clipboard)

    def load(self):
        if os.path.exists(SAVE_FILE):
            d = json.load(open(SAVE_FILE)); self.ai = d.get("ai", "Muse"); self.limit = int(d.get("limit", 350000)); self.tokens = int(d.get("tokens", 0))
            self.geometry(f"240x185+{d.get('x', 1200)}+{d.get('y', 80)}")
    def save(self):
        try: json.dump({"ai": self.ai, "limit": self.limit, "tokens": self.tokens, "x": self.winfo_x(), "y": self.winfo_y()}, open(SAVE_FILE, "w"))
        except Exception: pass
    def build(self):
        header = tk.Frame(self, bg="#111827"); header.pack(fill="x", padx=8, pady=(8, 0))
        self.title_label = tk.Label(header, text=f"🤖 {self.ai} • AUTO", fg="white", bg="#111827", font=("Segoe UI", 10, "bold")); self.title_label.pack(side="left")
        tk.Button(header, text="×", fg="white", bg="#374151", bd=0, width=2, command=self.on_close).pack(side="right")
        header.bind("<Button-1>", self.start_drag); header.bind("<B1-Motion>", self.do_drag); self.title_label.bind("<Button-1>", self.start_drag); self.title_label.bind("<B1-Motion>", self.do_drag)
        self.pct_label = tk.Label(self, text="0.0%", fg="white", bg="#111827", font=("Segoe UI", 22, "bold"), anchor="w"); self.pct_label.pack(fill="x", padx=10)
        self.tokens_label = tk.Label(self, text="0 / 350,000 tokens • auto", fg="#d1d5db", bg="#111827", font=("Segoe UI", 9), anchor="w"); self.tokens_label.pack(fill="x", padx=10)
        bar_frame = tk.Frame(self, bg="#1f2937", height=8); bar_frame.pack(fill="x", padx=10, pady=(8, 4))
        self.bar = tk.Frame(bar_frame, bg="#22c55e", height=8, width=10); self.bar.place(x=0, y=0, height=8)
        row = tk.Frame(self, bg="#111827"); row.pack(fill="x", padx=10, pady=6)
        self.ai_var = tk.StringVar(value=self.ai); ttk.OptionMenu(row, self.ai_var, self.ai, *LIMITS.keys(), command=self.on_ai).pack(side="left", fill="x", expand=True)
        tk.Button(row, text="+100", fg="white", bg="#2563eb", bd=0, padx=6, pady=3, command=lambda: self.bump(100)).pack(side="left", padx=3)
        tk.Button(row, text="Reset", fg="white", bg="#374151", bd=0, padx=6, pady=3, command=self.reset).pack(side="left")
        tk.Checkbutton(row, text="Auto", variable=self.auto, fg="white", bg="#111827", selectcolor="#111827", font=("Segoe UI", 8)).pack(side="left")
        tk.Label(self, text="Auto: just copy chat (Ctrl+C) — no Paste needed.\nOr tap +100 as you chat. Drag header to move.", fg="#9ca3af", bg="#111827", font=("Segoe UI", 8), justify="left").pack(fill="x", padx=10, pady=(0, 8))
    def start_drag(self, e): self._dx, self._dy = e.x, e.y
    def do_drag(self, e): self.geometry(f"+{self.winfo_x() + e.x - self._dx}+{self.winfo_y() + e.y - self._dy}")
    def on_close(self): self.save(); self.destroy()
    def on_ai(self, value): self.ai = value; self.limit = LIMITS[value]; self.title_label.config(text=f"🤖 {self.ai} • AUTO"); self.update_display(); self.save()
    def reset(self): self.tokens = 0; self.update_display(); self.save()
    def bump(self, n): self.tokens += n; self.update_display(); self.save()
    def poll_clipboard(self):
        if self.auto.get():
            try:
                text = self.clipboard_get()
                if text and text != self.last_clip and len(text) > 100:
                    self.last_clip = text; self.tokens = estimate_tokens(text); self.update_display(); self.save()
            except Exception: pass
        self.after(1000, self.poll_clipboard)
    def update_display(self):
        pct = min(100.0, (self.tokens / self.limit * 100) if self.limit else 0)
        self.pct_label.config(text=f"{pct:.1f}%"); self.tokens_label.config(text=f"{self.tokens:,} / {self.limit:,} tokens • auto • est.")
        color = "#ef4444" if pct >= 80 else "#f59e0b" if pct >= 50 else "#22c55e"; self.bar.config(bg=color); self.bar.place(width=max(4, int(220 * pct / 100)))

if __name__ == "__main__":
    App().mainloop()
