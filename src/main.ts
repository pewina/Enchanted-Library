import './styles/upgrade.css';

type Quality = 'auto' | 'high' | 'balanced' | 'low';
const QUALITY_KEY = 'enchanted-library-quality';
declare global { interface Window { setLibraryQuality?: (mode: 'high' | 'balanced' | 'low') => void } }
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function qualityForDevice(): Exclude<Quality, 'auto'> {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (memory <= 2 || cores <= 4 || prefersReducedMotion) return 'low';
  if (memory >= 8 && cores >= 8) return 'high';
  return 'balanced';
}

function addExperienceControls() {
  const tools = document.querySelector<HTMLElement>('#tools');
  if (!tools || document.querySelector('#experience-settings')) return;
  const wrap = document.createElement('div');
  wrap.id = 'experience-settings';
  wrap.innerHTML = `
    <button id="experience-button" type="button" title="Display and motion settings" aria-label="Display and motion settings">⚙</button>
    <div id="experience-panel" hidden role="group" aria-label="Display and motion settings">
      <label for="quality-choice">3D quality</label>
      <select id="quality-choice">
        <option value="auto">Automatic</option><option value="high">High</option>
        <option value="balanced">Balanced</option><option value="low">Battery saver</option>
      </select>
      <p id="quality-note">Optimises visual effects for this device.</p>
      <label class="motion-row"><input id="motion-choice" type="checkbox"> Reduce motion</label>
    </div>`;
  tools.append(wrap);
  const panel = wrap.querySelector<HTMLElement>('#experience-panel')!;
  const quality = wrap.querySelector<HTMLSelectElement>('#quality-choice')!;
  const motion = wrap.querySelector<HTMLInputElement>('#motion-choice')!;
  const saved = (localStorage.getItem(QUALITY_KEY) as Quality | null) ?? 'auto';
  quality.value = saved;
  motion.checked = prefersReducedMotion;
  wrap.querySelector('#experience-button')?.addEventListener('click', () => { panel.hidden = !panel.hidden; });
  quality.addEventListener('change', () => {
    localStorage.setItem(QUALITY_KEY, quality.value);
    applyQuality(quality.value as Quality);
  });
  motion.addEventListener('change', () => {
    document.documentElement.classList.toggle('reduce-motion', motion.checked);
  });
  applyQuality(saved);
}

function applyQuality(choice: Quality) {
  const mode = choice === 'auto' ? qualityForDevice() : choice;
  document.documentElement.dataset.quality = mode;
  const note = document.querySelector<HTMLElement>('#quality-note');
  if (note) note.textContent = `${mode[0].toUpperCase()}${mode.slice(1)} rendering profile selected.`;
  // The original Three.js scene remains intact. This cap keeps the canvas crisp
  // without asking mobile GPUs to render at excessive device-pixel ratios.
  const cap = mode === 'high' ? 2 : mode === 'balanced' ? 1.5 : 1;
  document.documentElement.style.setProperty('--render-pixel-ratio', String(Math.min(window.devicePixelRatio || 1, cap)));
  window.setLibraryQuality?.(mode);
}

function registerPwa() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(console.warn));
  }
}

addExperienceControls();
registerPwa();
