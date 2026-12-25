import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const plugin = new URL('../plugins/video-ia/', import.meta.url);
const skill = new URL('skills/video-ia/', plugin);
const read = (name, base = skill) => readFileSync(new URL(name, base), 'utf8');

test('video-ia está no catálogo com referências locais que viajam com a skill', () => {
  const entry = JSON.parse(read('../../.claude-plugin/marketplace.json', plugin)).plugins.find(p => p.name === 'video-ia');
  const manifest = JSON.parse(read('.claude-plugin/plugin.json', plugin));
  assert.equal(entry.source, './plugins/video-ia');
  assert.equal(entry.version, manifest.version);
  const body = read('SKILL.md');
  assert.match(body, /^---\r?\nname: video-ia\r?\n/);
  const links = Array.from(body.matchAll(/\]\(([^)]+)\)/g), m => m[1]);
  assert.ok(links.includes('reference/conferencia.md'));
  for (const link of links) {
    assert.ok(new URL(link, skill).href.startsWith(skill.href), link);
    assert.ok(read(link).length);
  }
});

test('os comandos publicados montam A/B com voz e recortam os quadros 24 a 71', t => {
  for (const bin of ['ffmpeg', 'ffprobe']) {
    if (spawnSync(bin, ['-version']).error?.code === 'ENOENT') return t.skip(bin + ' ausente');
  }
  const cwd = mkdtempSync(path.join(tmpdir(), 'video ia '));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  function run(bin, ...args) {
    const r = spawnSync(bin, args, { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  }
  for (const [file, color, size] of [['A.mp4', 'red', '160x90'], ['B.mp4', 'blue', '90x160']]) {
    run('ffmpeg', '-f', 'lavfi', '-i', `color=${color}:s=${size}:r=24:d=3`, file);
  }
  run('ffmpeg', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '3', 'voz.wav');
  // Executa os exemplos do arquivo sem recorrer ao shell.
  const commands = read('reference/conferencia.md').split(/\r?\n/).filter(l => /^ff(mpeg|probe) /.test(l))
    .map(line => line.match(/"[^"]*"|\S+/g).map(arg => arg.replace(/^"|"$/g, '')));
  assert.equal(commands.length, 4);
  const [ab, cut, probe, decode] = commands;
  run(...ab);
  const pair = JSON.parse(run(...probe.slice(0, -1), 'AB.mp4')).streams;
  assert.deepEqual(pair.map(s => s.codec_type), ['video', 'audio']);
  assert.equal(pair[0].width, 1280);
  run(...cut);
  const { streams } = JSON.parse(run(...probe));
  assert.equal(streams.length, 1);
  assert.equal(streams[0].avg_frame_rate, '24/1');
  assert.equal(streams[0].nb_read_frames, '48');
  assert.equal(Number(streams[0].duration), 2);
  run(...decode);
});
