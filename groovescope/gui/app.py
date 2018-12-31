"""Aplicación de escritorio de groovescope (PySide6 y pyqtgraph). / Desktop GUI application for groovescope (PySide6 and pyqtgraph)."""

import sys
import numpy as np
import pyqtgraph as pg
from PySide6.QtWidgets import (
    QApplication,
    QMainWindow,
    QVBoxLayout,
    QWidget,
    QPushButton,
    QFileDialog,
    QHBoxLayout,
    QLabel,
)
from PySide6.QtCore import Qt

from groovescope.core.audio import load_audio, LibrosaOnsetDetector, LibrosaBeatTracker
from groovescope.core.metrics import compute_microtiming

UI_TEXT = {
    "es": {
        "window_title": "Groovescope v1.0.0 — Microscopio de groove",
        "btn_load": "Cargar audio",
        "btn_lang": "ES / EN (actual: ES)",
        "no_file": "Sin archivo cargado",
        "plot_title": "Microscopio de groove",
        "axis_time": "Tiempo",
        "axis_amp": "Amplitud",
        "dialog_title": "Abrir audio",
        "dialog_filter": "Archivos de audio (*.wav *.flac *.aiff)",
        "loading": "Cargando {path}...",
        "detecting": "Detectando eventos...",
        "loaded": "Cargado. {onsets} ataques, {beats} pulsos.",
        "error": "Error: {error}",
    },
    "en": {
        "window_title": "Groovescope v1.0.0 — Groove Microscope",
        "btn_load": "Load Audio",
        "btn_lang": "ES / EN (active: EN)",
        "no_file": "No file loaded",
        "plot_title": "Groove Microscope",
        "axis_time": "Time",
        "axis_amp": "Amplitude",
        "dialog_title": "Open Audio",
        "dialog_filter": "Audio Files (*.wav *.flac *.aiff)",
        "loading": "Loading {path}...",
        "detecting": "Detecting events...",
        "loaded": "Loaded. {onsets} onsets, {beats} beats.",
        "error": "Error: {error}",
    },
}


class MainView(QWidget):
    def __init__(self, lang: str = "es", on_lang_change=None):
        super().__init__()
        self.lang = "en" if str(lang).lower() == "en" else "es"
        self.on_lang_change = on_lang_change
        self._status_key = "no_file"
        self._status_kwargs = {}

        self.layout = QVBoxLayout(self)

        self.controls = QHBoxLayout()
        self.btn_load = QPushButton()
        self.btn_load.clicked.connect(self.load_file)
        self.lbl_info = QLabel()
        self.btn_lang = QPushButton()
        self.btn_lang.clicked.connect(self.toggle_language)

        self.controls.addWidget(self.btn_load)
        self.controls.addWidget(self.lbl_info)
        self.controls.addStretch()
        self.controls.addWidget(self.btn_lang)

        self.layout.addLayout(self.controls)

        self.plot_widget = pg.PlotWidget()
        self.plot_widget.showGrid(x=True, y=True)
        self.layout.addWidget(self.plot_widget)

        self.waveform_curve = None
        self.onset_lines = []
        self.beat_lines = []

        self.apply_language(self.lang)

    def _set_status(self, key: str, **kwargs):
        self._status_key = key
        self._status_kwargs = kwargs
        tmpl = UI_TEXT[self.lang][key]
        self.lbl_info.setText(tmpl.format(**kwargs) if kwargs else tmpl)

    def apply_language(self, lang: str):
        self.lang = "en" if str(lang).lower() == "en" else "es"
        txt = UI_TEXT[self.lang]
        self.btn_load.setText(txt["btn_load"])
        self.btn_lang.setText(txt["btn_lang"])
        self.plot_widget.setTitle(txt["plot_title"])
        self.plot_widget.setLabel("bottom", txt["axis_time"], units="s")
        self.plot_widget.setLabel("left", txt["axis_amp"])
        self._set_status(self._status_key, **self._status_kwargs)
        if self.on_lang_change:
            self.on_lang_change(self.lang)

    def toggle_language(self):
        next_lang = "en" if self.lang == "es" else "es"
        self.apply_language(next_lang)

    def load_file(self):
        txt = UI_TEXT[self.lang]
        path, _ = QFileDialog.getOpenFileName(self, txt["dialog_title"], "", txt["dialog_filter"])
        if not path:
            return

        self._set_status("loading", path=path)
        QApplication.processEvents()

        try:
            y, sr = load_audio(path)
            self._set_status("detecting")
            QApplication.processEvents()

            # Simple decimation for visualization
            decimation_factor = max(1, len(y) // 500000)
            times = np.arange(len(y)) / sr

            self.plot_widget.clear()
            self.onset_lines.clear()
            self.beat_lines.clear()
            self.waveform_curve = self.plot_widget.plot(
                times[::decimation_factor],
                y[::decimation_factor],
                pen=pg.mkPen("c", width=1),
            )

            # Onset detection
            detector = LibrosaOnsetDetector()
            onsets = detector.detect_onsets(y, sr)

            for onset in onsets:
                line = pg.InfiniteLine(
                    pos=onset.time,
                    angle=90,
                    pen=pg.mkPen("y", width=1, style=Qt.DashLine),
                )
                self.plot_widget.addItem(line)
                self.onset_lines.append(line)

            # Beat tracking
            beat_tracker = LibrosaBeatTracker()
            beats, tempo = beat_tracker.track_beats(y, sr)

            for beat in beats:
                line = pg.InfiniteLine(pos=beat.time, angle=90, pen=pg.mkPen("r", width=2))
                self.plot_widget.addItem(line)
                self.beat_lines.append(line)

            self._set_status("loaded", onsets=len(onsets), beats=len(beats))

        except Exception as e:
            self._set_status("error", error=e)


class GroovescopeApp(QMainWindow):
    def __init__(self, lang: str = "es"):
        super().__init__()
        self.resize(1200, 800)

        self.main_view = MainView(lang=lang, on_lang_change=self._update_window_title)
        self.setCentralWidget(self.main_view)
        self._update_window_title(self.main_view.lang)

    def _update_window_title(self, lang: str):
        self.setWindowTitle(UI_TEXT[lang]["window_title"])


def run_gui(lang: str = "es"):
    app = QApplication(sys.argv)
    window = GroovescopeApp(lang=lang)
    window.show()
    sys.exit(app.exec())
