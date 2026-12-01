@echo off
python TokenOverlay.py
if errorlevel 1 (
  echo Python not found or tkinter missing. Install Python from python.org and tick "Add to PATH".
  pause
)
