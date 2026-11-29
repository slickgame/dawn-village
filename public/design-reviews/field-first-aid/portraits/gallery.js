(() => {
  'use strict';
  const appearances = [
    { id: 'rin', label: 'Rin', role: 'Jōnin', detail: 'Player Jōnin' },
    { id: 'ren', label: 'Akira Ibara', role: 'Genin', detail: 'Ren appearance' },
    { id: 'nobu', label: 'Sumi Aven', role: 'Genin', detail: 'Nobu appearance' },
    { id: 'kiko', label: 'Yuzu Kaji', role: 'Genin', detail: 'Kiko appearance' },
    { id: 'kaori', label: 'Kaori', role: 'Genin', detail: 'Appearance set' },
    { id: 'toma', label: 'Toma', role: 'Genin', detail: 'Appearance set' },
    { id: 'minori', label: 'Minori', role: 'Genin', detail: 'Appearance set' },
    { id: 'sora', label: 'Sora', role: 'Genin', detail: 'Appearance set' },
    { id: 'kohana', label: 'Kohana', role: 'Genin', detail: 'Appearance set' },
    { id: 'sade', label: 'Sade', role: 'Genin', detail: 'Appearance set' }
  ];
  const states = [
    { id: 'neutral', label: 'Full health', cue: 'HP full', note: 'Current HP equals maximum HP.' },
    { id: 'injured', label: 'Hurt', cue: 'HP missing', note: 'Conscious with some HP missing.' },
    { id: 'ko', label: 'Knocked out', cue: '0 HP', note: 'Unavailable for ordinary field aid.' }
  ];
  const choices = document.getElementById('choices');
  const portraits = document.getElementById('portraits');
  const announcement = document.getElementById('selection-status');
  const imagePath = (member, state) => './assets/' + member.id + '-' + state + '.webp';

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function portraitCard(member, state) {
    const figure = element('figure', 'portrait-card ' + state.id);
    const stage = element('div', 'portrait-stage');
    const image = document.createElement('img');
    image.src = imagePath(member, state.id);
    image.alt = member.label + ', ' + state.label.toLowerCase() + ' portrait';
    image.decoding = 'async';
    const cue = element('span', 'state-cue', state.cue);
    stage.append(image, cue);
    const caption = element('figcaption');
    caption.append(element('h3', '', state.label), element('p', '', state.note));
    figure.append(stage, caption);
    return figure;
  }

  function selectAppearance(index, moveFocus = false, announce = true) {
    const selected = appearances[index];
    for (const [position, button] of Array.from(choices.children).entries()) {
      const active = position === index;
      button.tabIndex = active ? 0 : -1;
      button.setAttribute('aria-checked', String(active));
      if (active && moveFocus) button.focus();
    }
    document.getElementById('rank').textContent = selected.role;
    document.getElementById('character').textContent = selected.label;
    document.getElementById('appearance').textContent = selected.detail;
    const available = selected.id === 'rin' ? states : states.slice(0, 2);
    portraits.style.setProperty('--state-count', available.length);
    portraits.replaceChildren(...available.map(state => portraitCard(selected, state)));
    if (announce) announcement.textContent = selected.label + '. ' + available.map(state => state.label).join(', ') + '.';
  }

  appearances.forEach((member, index) => {
    const button = element('button', 'appearance-choice');
    button.type = 'button';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-label', member.label + ', ' + member.role + ', ' + member.detail);
    const image = element('img');
    image.alt = '';
    image.src = imagePath(member, 'neutral');
    const text = element('span', 'choice-label');
    text.append(element('strong', '', member.label), element('small', '', member.detail));
    button.append(image, text);
    button.addEventListener('click', () => selectAppearance(index));
    button.addEventListener('keydown', event => {
      const count = appearances.length;
      const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
      let next;
      if (direction) next = (index + direction + count) % count;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = count - 1;
      else return;
      event.preventDefault();
      selectAppearance(next, true);
    });
    choices.append(button);
  });
  selectAppearance(0, false, false);
})();
