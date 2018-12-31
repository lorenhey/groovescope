"""Interfaz de línea de comandos de groovescope. / Command-line interface for groovescope."""

import click
import numpy as np
from groovescope.gui.app import run_gui
from groovescope.core.audio import load_audio, LibrosaOnsetDetector, LibrosaBeatTracker
from groovescope.core.metrics import compute_microtiming
from groovescope.core.models import ReferenceGrid

CLI_TEXT = {
    "es": {
        "analyzing": "Analizando {path}...",
        "detecting": "Detectando ataques...",
        "tracking": "Siguiendo el pulso...",
        "tempo": "Tempo mediano global: {tempo:.1f} BPM",
        "offset": "Desfase mediano global de eventos: {median_ms:+.1f} ms (MAD: {mad_ms:.1f} ms)",
        "no_results": "No hay resultados de timing para mostrar.",
        "generating": "Generando audios sintéticos de demostración en {out_dir}...",
        "done": "Listo. Podés analizarlos con:",
    },
    "en": {
        "analyzing": "Analyzing {path}...",
        "detecting": "Detecting onsets...",
        "tracking": "Tracking beats...",
        "tempo": "Global median tempo: {tempo:.1f} BPM",
        "offset": "Overall events median offset: {median_ms:+.1f} ms (MAD: {mad_ms:.1f} ms)",
        "no_results": "No timing results to show.",
        "generating": "Generating synthetic demos in {out_dir}...",
        "done": "Done. You can analyze them with:",
    },
}


def _resolve_lang(ctx: click.Context, sub_lang: str | None) -> str:
    if sub_lang:
        return sub_lang.lower()
    if ctx.obj and isinstance(ctx.obj, dict) and ctx.obj.get("lang"):
        return str(ctx.obj["lang"]).lower()
    return "es"


@click.group()
@click.option(
    "--lang",
    type=click.Choice(["es", "en"], case_sensitive=False),
    default="es",
    show_default=True,
    help="Idioma de salida (es|en). / Output language (es|en).",
)
@click.pass_context
def cli(ctx, lang):
    """Análisis de microtiming, swing y desfase temporal en audio y MIDI. / Audio and MIDI microtiming and timing analysis."""
    ctx.ensure_object(dict)
    ctx.obj["lang"] = lang.lower()


@cli.command(short_help="Abrir visor de escritorio / Launch desktop GUI.")
@click.option(
    "--lang",
    "sub_lang",
    type=click.Choice(["es", "en"], case_sensitive=False),
    default=None,
    help="Idioma de la interfaz (es|en). / Interface language (es|en).",
)
@click.pass_context
def gui(ctx, sub_lang):
    """Abrir la interfaz gráfica de escritorio / Launch the desktop GUI."""
    lang = _resolve_lang(ctx, sub_lang)
    run_gui(lang=lang)


@cli.command(short_help="Analizar timing de audio / Analyze audio timing.")
@click.argument("path", type=click.Path(exists=True))
@click.option(
    "--lang",
    "sub_lang",
    type=click.Choice(["es", "en"], case_sensitive=False),
    default=None,
    help="Idioma de salida (es|en). / Output language (es|en).",
)
@click.pass_context
def timing(ctx, path, sub_lang):
    """Analizar el microtiming de una pista de audio / Analyze timing of an audio track."""
    lang = _resolve_lang(ctx, sub_lang)
    msg = CLI_TEXT[lang]

    click.echo(msg["analyzing"].format(path=path))
    y, sr = load_audio(path)

    click.echo(msg["detecting"])
    detector = LibrosaOnsetDetector()
    onsets = detector.detect_onsets(y, sr)

    click.echo(msg["tracking"])
    beat_tracker = LibrosaBeatTracker()
    beats, tempo = beat_tracker.track_beats(y, sr)

    # naive grid construction
    grid = ReferenceGrid(beats=beats)

    timing_results = compute_microtiming(onsets, grid)

    if timing_results:
        deltas = np.array([res["delta_t"] for res in timing_results]) * 1000  # to ms
        median_ms = np.median(deltas)
        mad_ms = np.median(np.abs(deltas - median_ms))

        click.echo(msg["tempo"].format(tempo=np.nanmedian(tempo)))
        click.echo(msg["offset"].format(median_ms=median_ms, mad_ms=mad_ms))
    else:
        click.echo(msg["no_results"])


@cli.command(short_help="Generar demos sintéticos / Generate synthetic demos.")
@click.option(
    "--lang",
    "sub_lang",
    type=click.Choice(["es", "en"], case_sensitive=False),
    default=None,
    help="Idioma de salida (es|en). / Output language (es|en).",
)
@click.pass_context
def demo(ctx, sub_lang):
    """Generar archivos sintéticos de groove para demostración / Generate synthetic groove files for demonstration."""
    import os
    from groovescope.core.synthetic import create_demo_files

    lang = _resolve_lang(ctx, sub_lang)
    msg = CLI_TEXT[lang]

    out_dir = os.path.join(os.getcwd(), "demo_audio")
    click.echo(msg["generating"].format(out_dir=out_dir))
    create_demo_files(out_dir)
    click.echo(msg["done"])
    click.echo(f"  groovescope timing {os.path.join('demo_audio', 'demo_laidback_snare.wav')}")
    click.echo("  groovescope gui")


if __name__ == "__main__":
    cli()
