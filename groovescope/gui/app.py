import sys
import numpy as np
import pyqtgraph as pg
from PySide6.QtWidgets import (QApplication, QMainWindow, QVBoxLayout, QWidget, 
                               QPushButton, QFileDialog, QHBoxLayout, QLabel)
from PySide6.QtCore import Qt

from groovescope.core.audio import load_audio, LibrosaOnsetDetector, LibrosaBeatTracker
from groovescope.core.metrics import compute_microtiming

class MainView(QWidget):
    def __init__(self):
        super().__init__()
        self.layout = QVBoxLayout(self)
        
        self.controls = QHBoxLayout()
        self.btn_load = QPushButton("Load Audio")
        self.btn_load.clicked.connect(self.load_file)
        self.lbl_info = QLabel("No file loaded")
        
        self.controls.addWidget(self.btn_load)
        self.controls.addWidget(self.lbl_info)
        self.controls.addStretch()
        
        self.layout.addLayout(self.controls)
        
        self.plot_widget = pg.PlotWidget(title="Groove Microscope")
        self.plot_widget.setLabel('bottom', "Time", units='s')
        self.plot_widget.setLabel('left', "Amplitude")
        self.plot_widget.showGrid(x=True, y=True)
        self.layout.addWidget(self.plot_widget)
        
        self.waveform_curve = None
        self.onset_lines = []
        self.beat_lines = []
        
    def load_file(self):
        path, _ = QFileDialog.getOpenFileName(self, "Open Audio", "", "Audio Files (*.wav *.flac *.aiff)")
        if not path:
            return
            
        self.lbl_info.setText(f"Loading {path}...")
        QApplication.processEvents()
        
        try:
            y, sr = load_audio(path)
            self.lbl_info.setText("Detecting events...")
            QApplication.processEvents()
            
            # Simple decimation for visualization
            decimation_factor = max(1, len(y) // 500000)
            times = np.arange(len(y)) / sr
            
            self.plot_widget.clear()
            self.waveform_curve = self.plot_widget.plot(times[::decimation_factor], y[::decimation_factor], pen=pg.mkPen('c', width=1))
            
            # Onset detection
            detector = LibrosaOnsetDetector()
            onsets = detector.detect_onsets(y, sr)
            
            for onset in onsets:
                line = pg.InfiniteLine(pos=onset.time, angle=90, pen=pg.mkPen('y', width=1, style=Qt.DashLine))
                self.plot_widget.addItem(line)
                self.onset_lines.append(line)
                
            # Beat tracking
            beat_tracker = LibrosaBeatTracker()
            beats, tempo = beat_tracker.track_beats(y, sr)
            
            for beat in beats:
                line = pg.InfiniteLine(pos=beat.time, angle=90, pen=pg.mkPen('r', width=2))
                self.plot_widget.addItem(line)
                self.beat_lines.append(line)
                
            self.lbl_info.setText(f"Loaded. {len(onsets)} onsets, {len(beats)} beats.")
            
        except Exception as e:
            self.lbl_info.setText(f"Error: {e}")

class GroovescopeApp(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Groovescope v1.0.0")
        self.resize(1200, 800)
        
        self.main_view = MainView()
        self.setCentralWidget(self.main_view)

def run_gui():
    app = QApplication(sys.argv)
    window = GroovescopeApp()
    window.show()
    sys.exit(app.exec())
