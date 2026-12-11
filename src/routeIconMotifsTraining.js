// Drawn as isolated cels, to fit the route's existing medallion at any scale.
// Each motif has an outer silhouette, one broad shadow and a restrained spec.
export const trainingMotifs = Object.freeze({
  hands: `
    <g stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--skin)" d="M78 70 66 58l-6-12-1-22c0-4-2-7-5-7s-5 3-5 6v20L43 50l-3 11 10 12 16 11z"/>
      <path fill="var(--shade)" stroke="none" d="m60 46 6 12 12 12-12 14-16-11-7-9 8-7 3-10-1-27c3 0 4 3 4 5z"/>
      <path fill="var(--skin)" d="M17 72 31 58l6-15-1-23c0-4 2-7 5-7 4 0 6 3 6 7l1 27 8 2c4 1 5 4 4 6-1 3-3 5-6 4l-7-1-6 13-12 15z"/>
      <path fill="var(--shade)" stroke="none" d="m19 73 15-14 5-14 5 1 3 4 9 2c2 0 3 2 1 4l-11 1-7 14-11 13z"/>
      <path fill="var(--skin)" d="m49 63 6-7 5-3c2-1 4 0 5 2 1 2 0 4-3 6l-4 3-2 5"/>
      <path fill="var(--navy)" d="m11 78 11-12 16 13-12 13zM85 78 74 66 59 79l12 13z"/>
      <path fill="var(--paper)" d="m16 73 5-5 16 13-4 5zM80 72l-5-4-15 13 4 5z"/>
      <path class="icon-detail" stroke="var(--light)" stroke-width="1.6" fill="none" d="M40 19v18m13-14 .5 15M31 60l4-5"/>
    </g>`,
  teach: `
    <g stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--green)" d="M13 63c0-10 5-17 13-20l12-2c8 3 13 10 14 20l-8 14-28 1z"/>
      <path fill="var(--shade)" stroke="none" d="m31 47 11-2 6 8 1 11-7 9-15 1 3-9z"/>
      <path fill="var(--skin)" d="m22 28 5-8 15 1 5 8-3 13-8 7-12-6z"/>
      <path fill="var(--navy)" d="M19 31 17 23l3-8 7 3 1-9 7 6 7-6 2 8 8-1-3 11-7 5-4-6-6 3-6-4-1 9z"/>
      <path fill="var(--metal)" d="m19 27 8 1v6l-7-1z"/>
      <path fill="var(--warm)" d="M56 73c0-10 5-15 11-18l8 1c8 4 10 10 10 18l-4 8-22-2z"/>
      <path fill="var(--shade)" stroke="none" d="m73 59 8 6 3 9-4 6-10-1z"/>
      <path fill="var(--skin)" d="m59 44 6-8 12 2 5 7-3 11-8 6-9-5z"/>
      <path fill="var(--navy)" d="m57 49-2-11 6-6 7 2 4-4 4 5 7 1 2 7-4 9-4-6-7-3-7 4z"/>
      <path fill="var(--paper)" d="M22 67c10-5 18-5 28 1 8-5 14-5 23-1l-2 15c-9-2-15-1-22 4-9-4-17-5-25-3z"/>
      <path fill="none" stroke="var(--earth)" stroke-width="2" d="M49 70v12M29 70l10 1m19 0 8-1"/>
      <path fill="var(--skin)" d="m33 54 7 3 12 8-3 4-12-5-8-1z"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="1.5" d="m22 21 6-1m38 18 4-1"/>
    </g>`,
  element: `
    <g stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--red)" d="M57 12c4 11-10 13-15 24-5 11-1 22 9 24 5 1 13 0 20-9-2 10-12 18-23 18-14 0-24-10-24-22 0-13 11-18 16-29 1 6 0 10-2 14 8-4 16-10 19-20z"/>
      <path fill="var(--warm)" stroke="none" d="M55 27c-1 10-12 12-13 22-1 5 3 9 10 11-6 3-15-2-16-8-3-10 7-18 19-25z"/>
      <path fill="var(--teal)" d="M13 62c8 6 15 6 25 5 13-2 16-13 24-20 8-7 14-5 21-2-8 2-11 6-11 10-1 5 1 8 8 8-6 13-17 19-29 21-15 2-32-5-38-22z"/>
      <path fill="var(--shade)" stroke="none" d="M18 67c12 15 30 14 42 9 8-3 14-8 16-11l3-1c-7 13-16 17-28 19-14 2-29-4-33-16z"/>
      <path fill="var(--paper)" stroke="none" d="M49 67c10-5 12-14 18-18 4-3 9-4 14-4-9 4-12 7-13 12-5 4-11 8-19 10z"/>
      <path fill="var(--green)" d="M38 67c-3-11-8-14-23-12 3 9 10 14 23 12z"/>
      <path fill="none" stroke="var(--light)" stroke-width="1.5" d="m19 57 12 6"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="2" d="M56 18c-2 4-6 7-10 10m-5 48c5 1 9 0 12-1"/>
    </g>`,
  relationship: `
    <g stroke="var(--ink)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--teal)" d="M64 43c14 0 24 8 24 18 0 8-6 14-15 17l-1 9-9-7c-13 0-24-7-24-18 0-10 11-19 25-19z"/>
      <path fill="var(--shade)" stroke="none" d="M42 63c7 10 20 13 29 11 7-1 12-5 15-9-2 7-7 9-14 12l-1 7-8-5c-12-1-20-6-21-16z"/>
      <path fill="none" stroke="var(--paper)" stroke-width="2.6" d="M54 58h23M54 64h16"/>
      <path fill="var(--paper)" d="M40 15c19 0 33 8 33 21 0 11-12 20-29 21l-12 11 2-11C19 54 9 46 10 35c0-11 13-20 30-20z"/>
      <path fill="var(--shade)" stroke="none" d="M13 37c4 9 11 15 25 16 11 1 24-3 31-13-4 9-14 15-25 16L34 64l2-8C23 54 13 47 13 37z"/>
      <path fill="none" stroke="var(--ink)" stroke-width="2.7" d="M26 31h28M25 38h23"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="2" d="M22 26c3-3 9-5 14-5"/>
    </g>`,
  spar: `
    <defs><g id="route-spar-fist">
      <path fill="var(--navy)" d="m6 37 13-2 1 26-13 1z"/>
      <path fill="var(--paper)" d="m16 34 15-1 4 28-15 2z"/>
      <path fill="var(--skin)" d="M29 33 38 30l8 3 5 8-2 9-5 4-6 7-7-1z"/>
      <path fill="var(--darkwarm)" stroke="none" d="m32 51 9-1 8-7-1 6-5 4-5 7-6-2z"/>
      <path fill="none" stroke="var(--earth)" stroke-width="1.9" d="m21 37 6 7-7 5 8 7m9-20 7 4-5 9-6-2"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="1.6" d="m22 35 6 1m7-2 4-1"/>
    </g></defs>
    <g stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <use href="#route-spar-fist" transform="translate(2,-5) rotate(17 31 48) scale(.94,1)"/>
      <use href="#route-spar-fist" transform="translate(94,8) scale(-.94,1) rotate(17 31 48)"/>
      <path fill="var(--warm)" stroke-width="2.2" d="m49 13 3 10 10 2-8 4 2 10-8-7-8 3 4-8-5-7 8 2z"/>
      <path fill="none" stroke="var(--paper)" stroke-width="2.5" d="m36 20-4-5m28 21 5 3M48 62l-2 7"/>
    </g>`,
  control: `
    <g stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--teal)" d="M13 74c-1-7 13-12 35-13 22 0 36 5 36 12 0 6-14 12-37 12-19 0-34-4-34-11z"/>
      <path fill="var(--shade)" stroke="none" d="M16 77c6 3 17 6 31 6 18 0 30-4 34-7-5 4-15 8-35 8-13 0-24-2-30-7z"/>
      <path fill="none" stroke="var(--light)" stroke-width="2.3" d="M24 75c5 4 36 5 47-1m-34-2c5 1 16 1 21-1"/>
      <path fill="var(--skin)" d="M47 16 65 17l-1 23 7 12-4 12-40 4-10-3v-7l8-7 13-3 8-8z"/>
      <path fill="var(--shade)" stroke="none" d="m63 30-4 13 6 10-1 8-38 5-7-2 2-6 14-1 16-9 6-17z"/>
      <path fill="var(--navy)" d="m47 13 20 2 1 13-21-2zM44 39l22 4 4 10-28-5zM25 49l11-3 7 12-12 5z"/>
      <path fill="var(--earth)" d="m17 61 12 2 32-4 9-5 2 7-9 5-36 6-12-4z"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="1.6" d="m49 18 13 1m-15 24 12 3m-30 5 5 7"/>
      <path fill="var(--teal)" stroke-width="2" d="M76 37c5 7 5 9 0 11-4-2-3-6 0-11z"/>
    </g>`,
  aid: `
    <g stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--darkwarm)" d="M28 36c-1-13 5-18 16-19 11-1 21 7 19 18l-7 1c0-9-4-13-11-12-6 0-10 3-10 11z"/>
      <path fill="var(--earth)" d="m15 40 54-6 9 6 5 28-7 10-56 4-7-7-2-27z"/>
      <path fill="var(--paper)" d="m13 41 55-6 7 9 2 25-8 6-53 4-4-6z"/>
      <path fill="var(--shade)" stroke="none" d="m16 66 46-3 12-7 2 13-8 6-51 3z"/>
      <path fill="var(--red)" d="m38 45 9-1 1 7 8-1 1 8-8 1 1 7-9 1-1-7-7 1-1-8 7-1z"/>
      <path fill="var(--earth)" d="m18 39 7-1 4 37-8 1zm44-5 7-1 4 37-8 2z"/>
      <path fill="var(--metal)" d="m20 56 8-1 1 7-8 1zm44-5 8-1 1 7-8 1z"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="2" d="m30 41 15-2m7-1 7-1"/>
    </g>`,
  throwing: `
    <g stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      <path fill="var(--earth)" d="M18 32c11-13 23-15 37-10l12 5c10 13 12 28 4 42-8 12-26 17-40 12l-9-6C8 63 7 45 18 32z"/>
      <path fill="var(--paper)" d="M67 62C61 76 47 84 33 79 19 75 13 60 19 46c5-15 21-22 34-17 14 4 19 18 14 33z"/>
      <path fill="var(--shade)" stroke="none" d="M68 48c-3 15-12 24-25 25-12 1-19-4-24-10 3 8 8 13 15 15 14 4 26-4 32-16 2-5 3-9 2-14z"/>
      <path fill="var(--warm)" d="M55 59c-3 7-11 11-18 8-7-2-10-10-7-17 3-8 11-12 18-9 7 2 10 10 7 18z"/>
      <path fill="var(--red)" stroke-width="2.4" d="M48 56c-1 4-5 6-8 5-4-1-5-5-3-9 1-4 5-6 8-4 3 1 5 4 3 8z"/>
      <path fill="var(--metal)" d="m66 12 5 17 16 7-17 4-7 16-5-17-16-7 17-4z"/>
      <path fill="var(--shade)" stroke="none" d="m65 33 6-3 14 6-16 3-6 15z"/>
      <circle cx="65" cy="33" r="3.8" fill="var(--navy)" stroke-width="2"/>
      <path class="icon-detail" fill="none" stroke="var(--light)" stroke-width="1.6" d="m65 18-4 10M19 46c4-9 9-13 17-15"/>
    </g>`,
});
