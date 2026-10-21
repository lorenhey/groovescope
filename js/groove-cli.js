/**
 * groove-cli.js - In-browser CLI emulator for groovescope commands.
 * 
 * Part of groovescope v2.0.0
 */

(function (window) {
  'use strict';

  function initCli(terminalElement, inputElement, appInstance) {
    if (!terminalElement || !inputElement) return;

    const history = [];
    let historyIdx = -1;

    function println(text, cssClass = '') {
      const line = document.createElement('div');
      line.className = 'cli-line ' + cssClass;
      line.textContent = text;
      terminalElement.appendChild(line);
      terminalElement.scrollTop = terminalElement.scrollHeight;
    }

    // Welcome banner
    println('====================================================================', 'cli-accent');
    println('  Groovescope v2.0.0 - Microscopio Temporal de Microtiming y Groove ', 'cli-accent');
    println('  Escribí "help" para ver los comandos disponibles o "presets".     ', 'cli-dim');
    println('====================================================================', 'cli-accent');

    function executeCommand(cmdStr) {
      const raw = cmdStr.trim();
      if (!raw) return;

      history.push(raw);
      historyIdx = history.length;

      println('groovescope:~$ ' + raw, 'cli-prompt');

      const parts = raw.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);

      switch (cmd) {
        case 'help':
          println('Comandos disponibles:');
          println('  presets                     Lista los presets y estilos rítmicos incluidos.');
          println('  load <id>                   Carga un preset en el banco de trabajo.');
          println('  play                        Inicia la reproducción de audio con Web Audio.');
          println('  stop                        Detiene la reproducción de audio.');
          println('  tempo <bpm>                 Ajusta el tempo en pulsos por minuto (BPM).');
          println('  timing                      Reporte estadístico de microtiming por instrumento.');
          println('  swing                       Calcula el ratio de swing y estabilidad temporal.');
          println('  relational                  Mide el desfase relativo (ej. Bajo respecto a Bombo).');
          println('  diff                        Compara la toma actual contra la cuadrícula robot.');
          println('  offset <track> <ms>         Desplaza un instrumento (kick, snare, hihat, bass).');
          println('  summary                     Resumen global de métricas del groove.');
          println('  report                      Genera reporte de auditoría completo en Markdown.');
          println('  clear                       Limpia la terminal.');
          break;

        case 'clear':
          terminalElement.innerHTML = '';
          break;

        case 'presets':
          println('Presets rítmicos en el catálogo:');
          window.GrooveCatalog.forEach(p => {
            println(`  • ${p.id.padEnd(30)} ${p.name} (${p.bpm} BPM)`);
          });
          break;

        case 'load':
          if (args.length === 0) {
            println('Uso: load <preset-id>. Escribí "presets" para ver la lista.', 'cli-warn');
          } else {
            const id = args[0].toLowerCase();
            const found = window.GrooveCatalog.find(p => p.id.toLowerCase() === id);
            if (found) {
              appInstance.loadPreset(found.id);
              println(`✓ Preset cargado: ${found.name} (${found.bpm} BPM)`, 'cli-success');
            } else {
              println(`Preset no encontrado: "${id}".`, 'cli-error');
            }
          }
          break;

        case 'play':
          appInstance.playAudio();
          println('▶ Reproducción iniciada (Web Audio sintetizador)', 'cli-success');
          break;

        case 'stop':
          appInstance.stopAudio();
          println('■ Reproducción detenida', 'cli-dim');
          break;

        case 'tempo':
          if (args.length === 0) {
            println(`Tempo actual: ${appInstance.tempoBpm.toFixed(1)} BPM`);
          } else {
            const val = parseFloat(args[0]);
            if (!isNaN(val) && val >= 30 && val <= 300) {
              appInstance.setTempo(val);
              println(`✓ Tempo ajustado a ${val.toFixed(1)} BPM`, 'cli-success');
            } else {
              println('El tempo debe estar entre 30 y 300 BPM.', 'cli-error');
            }
          }
          break;

        case 'timing':
          {
            const rep = appInstance.getTimingReport();
            println('--- Análisis de Microtiming por Instrumento ---', 'cli-accent');
            rep.forEach(r => {
              const sign = r.medianOffsetMs >= 0 ? '+' : '';
              println(`  ${r.name.padEnd(20)} Mediana: ${sign}${r.medianOffsetMs.toFixed(1)} ms | MAD: ${r.madOffsetMs.toFixed(1)} ms | σ_MAD: ${r.sigmaMs.toFixed(1)} ms`);
            });
          }
          break;

        case 'swing':
          {
            const s = appInstance.getSwingReport();
            println('--- Análisis de Swing ---', 'cli-accent');
            println(`  Ratio Mediano:     ${(s.medianRatio * 100).toFixed(1)}%`);
            println(`  Dispersión MAD:    ${(s.madRatio * 100).toFixed(2)}%`);
            println(`  Clasificación:     ${s.description}`);
          }
          break;

        case 'relational':
          {
            const rel = appInstance.getRelationalReport();
            println('--- Relational Timing (Inter-Instrumental) ---', 'cli-accent');
            println(`  Bajo respecto a Bombo:     ${rel.bassKickMs >= 0 ? '+' : ''}${rel.bassKickMs.toFixed(1)} ms (MAD: ${rel.bassKickMadMs.toFixed(1)} ms)`);
            println(`  Caja respecto a Hi-Hat:    ${rel.snareHiHatMs >= 0 ? '+' : ''}${rel.snareHiHatMs.toFixed(1)} ms (MAD: ${rel.snareHiHatMadMs.toFixed(1)} ms)`);
          }
          break;

        case 'diff':
          {
            const d = appInstance.getDiffReport();
            println('--- Comparación de Desempeño: Toma Actual vs. Robot Quantized ---', 'cli-accent');
            println(`  Desfase Mediano (Δ med):   ${d.diffMedianMs >= 0 ? '+' : ''}${d.diffMedianMs.toFixed(1)} ms`);
            println(`  Diferencia en MAD (Δ MAD): ${d.diffMadMs >= 0 ? '+' : ''}${d.diffMadMs.toFixed(1)} ms`);
            println(`  Evaluación:                ${d.tighterTake}`);
          }
          break;

        case 'offset':
          if (args.length < 2) {
            println('Uso: offset <track: kick|snare|hihat|bass> <ms: +/- número>', 'cli-warn');
          } else {
            const tr = args[0].toLowerCase();
            const ms = parseFloat(args[1]);
            if (isNaN(ms)) {
              println('El valor de milisegundos debe ser numérico.', 'cli-error');
            } else {
              appInstance.shiftTrackOffset(tr, ms);
              println(`✓ Desfase de ${tr} ajustado a ${ms >= 0 ? '+' : ''}${ms.toFixed(1)} ms`, 'cli-success');
            }
          }
          break;

        case 'summary':
          {
            const s = appInstance.getSummary();
            println('--- Resumen del Groove ---', 'cli-accent');
            println(`  Preset:          ${s.name}`);
            println(`  Estilo:          ${s.style}`);
            println(`  Tempo:           ${s.bpm} BPM`);
            println(`  Desfase Caja:    ${s.snareMedianMs >= 0 ? '+' : ''}${s.snareMedianMs.toFixed(1)} ms (${s.snareMedianMs > 3 ? 'Laid-back' : (s.snareMedianMs < -3 ? 'Ahead' : 'On-grid')})`);
            println(`  Swing Ratio:     ${(s.swingRatio * 100).toFixed(1)}% (${s.swingDesc})`);
            println(`  Tightness (MAD): ${s.overallMadMs.toFixed(1)} ms`);
          }
          break;

        case 'report':
          println(appInstance.generateMarkdownReport());
          break;

        default:
          println(`Comando no reconocido: "${cmd}". Escribí "help" para ver los comandos.`, 'cli-error');
          break;
      }
    }

    inputElement.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = inputElement.value;
        inputElement.value = '';
        executeCommand(val);
      } else if (e.key === 'ArrowUp') {
        if (history.length > 0 && historyIdx > 0) {
          historyIdx--;
          inputElement.value = history[historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIdx < history.length - 1) {
          historyIdx++;
          inputElement.value = history[historyIdx];
        } else {
          historyIdx = history.length;
          inputElement.value = '';
        }
      }
    });
  }

  window.GrooveCli = { init: initCli };
})(typeof window !== 'undefined' ? window : this);
