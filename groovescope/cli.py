import click
from groovescope.gui.app import run_gui
from groovescope.core.audio import load_audio, LibrosaOnsetDetector, LibrosaBeatTracker
from groovescope.core.metrics import compute_microtiming
from groovescope.core.models import ReferenceGrid
import numpy as np

@click.group()
def cli():
    """Groovescope: A time microscope for musical performances."""
    pass

@cli.command()
def gui():
    """Launch the desktop GUI."""
    run_gui()

@cli.command()
@click.argument("path", type=click.Path(exists=True))
def timing(path):
    """Analyze timing of an audio track."""
    click.echo(f"Analyzing {path}...")
    y, sr = load_audio(path)
    
    click.echo("Detecting onsets...")
    detector = LibrosaOnsetDetector()
    onsets = detector.detect_onsets(y, sr)
    
    click.echo("Tracking beats...")
    beat_tracker = LibrosaBeatTracker()
    beats, tempo = beat_tracker.track_beats(y, sr)
    
    # naive grid construction
    grid = ReferenceGrid(beats=beats)
    
    timing_results = compute_microtiming(onsets, grid)
    
    if timing_results:
        deltas = np.array([res["delta_t"] for res in timing_results]) * 1000 # to ms
        median_ms = np.median(deltas)
        mad_ms = np.median(np.abs(deltas - median_ms))
        
        click.echo(f"Global median tempo: {np.nanmedian(tempo):.1f} BPM")
        click.echo(f"Overall Events median offset: {median_ms:+.1f} ms (MAD: {mad_ms:.1f} ms)")
    else:
        click.echo("No timing results to show.")

@cli.command()
def demo():
    """Generate synthetic groove files for demonstration."""
    import os
    from groovescope.core.synthetic import create_demo_files
    out_dir = os.path.join(os.getcwd(), "demo_audio")
    click.echo(f"Generating synthetic demos in {out_dir}...")
    create_demo_files(out_dir)
    click.echo("Done. You can analyze them with:")
    click.echo(f"  groovescope timing {os.path.join('demo_audio', 'demo_laidback_snare.wav')}")
    click.echo("  groovescope gui")
        
if __name__ == "__main__":
    cli()
