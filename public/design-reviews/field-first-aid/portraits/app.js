'use strict';

(() => {
  const fixture = window.fieldAidFixture;
  const root = document.getElementById('aid-root');
  const get = id => document.getElementById(id);
  const options = fixture.options;
  const concepts = ['folio', 'rail', 'dossier'];
  const treatments = {
    bandage: { image: 'bandage', type: 'Field Medicine', cost: '1 kit · +2 helper fatigue', name: 'Bandage', note: 'Bandaging practices Field Medicine. The helper spends one packed First Aid Kit.' },
    medical: { image: 'healing-palm', type: 'Known technique', cost: '10 chakra · +3 healer fatigue', name: 'Healing Palm', note: 'Healing Palm restores up to 20 HP and gives the healer practice with a known technique.' },
    learn: { image: 'lesson', type: 'No HP restored', cost: '4 chakra · +3 fatigue each', name: 'Healing Palm study', note: 'Instruction advances Healing Palm learning. The technique becomes available at 100%.' }
  };
  const portraitKeys = {'Akira Ibara':'ren', 'Sumi Aven':'nobu', 'Yuzu Kaji':'kiko', 'Rin':'rin'};
  const people = new Map(fixture.roster.map(person => [person.id, person]));
  const shortName = id => people.get(id).name.split(' ')[0];
  const escaped = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const toPair = choice => [choice.actorId, choice.partnerId];
  const params = new URLSearchParams(location.search);
  let concept = concepts.includes(params.get('concept')) ? params.get('concept') : 'folio';
  let treatment = Object.hasOwn(options, params.get('care')) ? params.get('care') : 'bandage';
  let pair = toPair(options[treatment].choice);
  let phase = 'setup';
  const previewRecord = () => options[treatment].eligiblePairs.find(choice => choice.actorId === pair[0] && choice.partnerId === pair[1]);

  function updateUrl() {
    if (location.protocol === 'file:' || location.protocol === 'about:' || location.protocol === 'data:') return;
    const url = new URL(location.href);
    url.searchParams.set('concept', concept);
    url.searchParams.set('care', treatment);
    url.searchParams.delete('pick');
    try { history.replaceState(null, '', url); } catch { /* Downloads and embedded previews permit local interaction. */ }
  }

  function displayRoster(preview) {
    return fixture.roster.map(person => {
      const cost = phase === 'result' ? preview.costs.find(item => item.id === person.id) : null;
      const hp = phase === 'result' && preview.healing?.id === person.id ? preview.healing.after : person.hp;
      const key = portraitKeys[person.name];
      const healthyPortrait = './assets/' + key + '-neutral.webp';
      const injuredPortrait = './assets/' + key + '-injured.webp';
      return {
        ...person, hp,
        fatigue: person.fatigue + (cost?.fatigue ?? 0),
        chakra: person.chakra - (cost?.chakra ?? 0),
        healthyPortrait, injuredPortrait,
        knockedOutPortrait: key === 'rin' ? './assets/rin-ko.webp' : undefined,
        portrait: hp < person.maxHp ? injuredPortrait : healthyPortrait
      };
    });
  }

  function renderRoster(roster) {
    get('roster').innerHTML = roster.map(person => {
      const missing = person.maxHp - person.hp;
      return '<figure class="squad-member' + (missing ? ' injured' : '') + '"><img alt="" src="' + escaped(person.portrait) + '"><span><strong>' + escaped(person.name) + '</strong><small>' +
        person.hp + ' / ' + person.maxHp + ' HP</small><em>' + (missing ? missing + ' HP missing' : 'Full health') + '</em></span><span class="mini-hp" aria-hidden="true"><i style="width:' +
        (100 * person.hp / person.maxHp) + '%"></i></span></figure>';
    }).join('');
  }

  function candidates(slot, otherId) {
    const key = slot === 0 ? 'actorId' : 'partnerId';
    const otherKey = slot === 0 ? 'partnerId' : 'actorId';
    return [...new Set(options[treatment].eligiblePairs.filter(choice => !otherId || choice[otherKey] === otherId).map(choice => choice[key]))];
  }

  function reason(slot, id, otherId) {
    const person = people.get(id);
    if (!person || candidates(slot, otherId).includes(id)) return '';
    if (slot === 1 && treatment !== 'learn') {
      if (!person.hp) return 'Must be conscious';
      if (person.hp >= person.maxHp) return 'Already at full health';
    }
    if (treatment === 'learn') {
      if (slot === 1 && person.healingPalmProficiency < 70) return 'Tutor needs 70 Healing Palm proficiency';
      if (slot === 0 && !candidates(0).includes(id)) return 'Already knows Healing Palm';
    }
    if (id === otherId) return 'Already assigned to the other role';
    if (slot === 0 && treatment === 'medical' && !candidates(0).includes(id)) return 'Must know Healing Palm';
    return 'Unavailable for this pairing';
  }

  function renderTreatments() {
    const disabled = phase === 'setup' ? '' : ' disabled';
    get('treatments').innerHTML = Object.entries(treatments).map(([id, info]) =>
      '<button type="button" class="treatment" data-care="' + id + '" aria-pressed="' + (treatment === id) + '"' + disabled +
      '><img class="art-icon" alt="" src="../assets/' + info.image + '.webp"><span class="treatment-copy"><strong>' +
      escaped(options[id].title) + '</strong><small>' + escaped(info.cost) + '</small></span><span class="treatment-tag">' +
      escaped(info.type) + '</span></button>').join('');
  }

  function metric(label, before, after, delta, kind='change') {
    const diff = delta > 0 ? '+' + delta : String(delta).replace('-', '−');
    return '<dl class="metric" data-kind="' + kind + '"><dt>' + escaped(label) + '</dt><dd>' + escaped(before) +
      '<i aria-hidden="true"> → </i><span class="aid-sr"> to </span>' + escaped(after) + '</dd><b>' + escaped(diff) + '</b></dl>';
  }

  function renderForecast(preview) {
    const skipped = phase === 'skipped';
    get('forecast-heading').textContent = skipped ? 'Care skipped' : phase === 'result' ? 'Care result' : 'Care forecast';
    get('forecast-state').textContent = phase === 'setup' ? 'Before → after' : 'Sample outcome';
    get('note').textContent = skipped ? fixture.skip.text : treatments[treatment].note;
    if (skipped) {
      get('metrics').innerHTML = '<p class="skip-message">The squad spent no resources at this stop.</p>';
      return;
    }
    const rows = [];
    if (preview.healing) {
      const {id, before, after} = preview.healing;
      rows.push(metric(shortName(id) + ' · HP', before, after, after - before));
    }
    for (const change of preview.changes) {
      const percent = change.label.includes('Healing Palm');
      const shortField = val => val.split(' ').at(-1);
      const before = change.beforeText ? shortField(change.beforeText) : change.before + (percent ? '%' : '');
      const after = change.afterText ? shortField(change.afterText) : change.after + (percent ? '%' : '');
      rows.push(metric(shortName(change.id) + ' · ' + change.label, before, after, change.after - change.before));
    }
    if (preview.supply) {
      const item = preview.supply;
      rows.push(metric(item.label, item.before, item.after, item.after - item.before, 'cost'));
    }
    for (const item of preview.costs) {
      if (item.chakra) rows.push(metric(shortName(item.id) + ' · Chakra', item.chakraBefore, item.chakraBefore - item.chakra, -item.chakra, 'cost'));
      if (item.fatigue) rows.push(metric(shortName(item.id) + ' · Fatigue', item.fatigueBefore, item.fatigueBefore + item.fatigue, item.fatigue, 'cost'));
    }
    get('metrics').innerHTML = rows.join('');
  }

  function render() {
    const preview = previewRecord().preview;
    const roster = displayRoster(preview);
    root.dataset.concept = concept;
    root.dataset.phase = phase;
    get('care-workspace').setAttribute('aria-labelledby', 'tab-' + concept);
    root.querySelectorAll('.concept-tabs button').forEach(button => {
      const current = button.dataset.concept === concept;
      button.setAttribute('aria-selected', String(current));
      button.tabIndex = current ? 0 : -1;
    });
    renderRoster(roster);
    renderTreatments();
    window.renderSelector({
      variant: concept, roles: options[treatment].roles.map(role => role === 'Teacher' ? 'Tutor' : role),
      pair: [...pair], roster, candidates, reason, finished: phase !== 'setup',
      getPreview(draftPair) {
        return options[treatment].eligiblePairs.find(choice => choice.actorId === draftPair[0] && choice.partnerId === draftPair[1])?.preview;
      },
      onPair(next) {
        if (phase !== 'setup') return;
        const match = options[treatment].eligiblePairs.find(item => item.actorId === next[0] && item.partnerId === next[1]);
        if (!match) return;
        pair = toPair(match);
        render();
        get('announcement').textContent = 'Pair selected: ' + shortName(pair[0]) + ' and ' + shortName(pair[1]) + '. Forecast updated.';
      }
    });
    renderForecast(preview);
    get('summary-label').textContent = phase === 'setup' ? 'Selected care' : 'Concept result';
    get('summary').textContent = phase === 'skipped' ? 'Continued without treatment' : treatments[treatment].name + ' · ' + shortName(pair[0]) + ' + ' + shortName(pair[1]);
    get('caption').textContent = phase === 'setup' ? 'One action at this stop' : 'Sample outcome · campaign untouched';
    root.querySelector('.footer-icon').src = '../assets/' + treatments[treatment].image + '.webp';
    get('skip').hidden = phase !== 'setup';
    get('apply').textContent = phase === 'setup' ? 'Preview result →' : 'Back to setup ↶';
  }

  function selectConcept(name) {
    if (!concepts.includes(name)) return;
    concept = name;
    updateUrl();
    render();
  }

  root.querySelector('.concept-tabs').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) selectConcept(button.dataset.concept);
  });

  root.querySelector('.concept-tabs').addEventListener('keydown', event => {
    const index = concepts.indexOf(concept);
    const next = {ArrowRight: (index + 1) % 3, ArrowLeft: (index + 2) % 3, Home: 0, End: 2}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectConcept(concepts[next]);
    get('tab-' + concepts[next]).focus();
  });

  get('treatments').addEventListener('click', event => {
    const button = event.target.closest('button[data-care]');
    if (!button || phase !== 'setup') return;
    treatment = button.dataset.care;
    if (!previewRecord()) pair = toPair(options[treatment].choice);
    updateUrl();
    render();
    get('treatments').querySelector('[data-care="' + treatment + '"]').focus({preventScroll:true});
    get('announcement').textContent = options[treatment].title + ' selected. Forecast updated.';
  });

  get('skip').addEventListener('click', () => {
    phase = 'skipped';
    render();
    get('apply').focus({preventScroll:true});
    get('announcement').textContent = 'Care skipped. No resources spent.';
  });
  get('apply').addEventListener('click', () => {
    phase = phase === 'setup' ? 'result' : 'setup';
    render();
    get('announcement').textContent = phase === 'result' ? 'Care result previewed. Squad condition updated.' : 'Care setup restored.';
  });

  root.querySelector('.route ol').innerHTML = Array.from({length:fixture.totalStages}, (_, i) =>
    '<li' + (i + 1 === fixture.stage ? ' aria-current="step"' : i + 1 < fixture.stage ? ' data-visited' : '') + '>' + (i + 1) + '</li>').join('');
  render();
  const pick = params.get('pick');
  if (pick === '0' || pick === '1') window.openSelector(Number(pick));
})();
