# M3.2D — Equipment & Weapon Specialization

Status: implementation design for the next combat-development layer.

## Goals

1. Replace prototype hard-coded combat gear with persistent character equipment.
2. Make weapon-specific actions require compatible equipped gear.
3. Keep **Weapon Arts** as the combat family while precise styles remain tags/types such as Kenjutsu and Bukijutsu.
4. Give tool/weapon-focused Genin a real mechanical identity without turning inventory management into busywork.
5. Prepare the **Items** command for consumables while keeping equipped weapons separate from one-use battle items.

## Initial equipment model

Each ninja has:

- **Weapon slot** — sword, staff, or other primary wielded weapon.
- **Tool slot** — kunai pouch, senbon kit, shuriken pouch, wire kit, etc.
- **Accessory slot** — deferred for later equipment/relic-like utility.

For M3.2D, only Weapon + Tool are active.

## Starter field gear

To preserve the existing fiction that academy graduates carry normal ninja tools:

- each Genin begins with a **Standard Kunai Pouch** equipped in the Tool slot;
- the player Jonin also begins with a Standard Kunai Pouch;
- swords/staffs/senbon kits are not automatically equipped unless granted by a later source;
- equipment is stored on the persistent run/character, not fabricated by the combat sandbox.

## Weapon-action rules

- Kunai Throw requires a compatible kunai pouch/tool item.
- Basic Slash requires a compatible sword in the Weapon slot.
- Staff attacks require a staff.
- Senbon attacks require an equipped senbon kit.
- Proficiency or aptitude never substitutes for missing physical equipment.
- Unequipping a weapon disables related actions without deleting learned techniques.

## Weapon specialization

Characters already have hidden tool familiarity. M3.2D should begin using the matching familiarity for the equipped weapon/tool rather than a single max-tool score.

Examples:

- Kunai Throw uses Kunai familiarity.
- sword techniques use Blade familiarity.
- staff techniques use Staff familiarity.
- senbon techniques use Senbon familiarity.

Later training can improve individual weapon familiarity independently.

## Ammo / consumable direction

Do **not** count individual kunai throws one by one in M3.2D. Treat ordinary reusable/replaceable ninja tools as a field pouch abstraction.

Suggested long-term hybrid model:

- Standard kunai/shuriken/senbon actions require the equipped pouch/kit but do not consume one inventory item per ordinary attack.
- Special consumables such as explosive tags, poison-coated tools, rare needles, bombs, medicine, or mission-specific gear consume inventory charges.
- Certain prolonged missions may add a finite **supplies** resource later if desired.

This keeps Weapon Arts usable without forcing constant inventory accounting.

## UI

The Squad screen should gain a compact **Equipment** manager.

For each ninja show:

- Weapon
- Tool
- available compatible gear
- techniques that will be enabled/disabled by a proposed change

Combat Move Details should continue to show the required gear when an action is disabled.

## Art rule

Large persistent weapons (sword, staff, etc.) should eventually be represented in that character's battle/full-body art. M3.2D may use data/UI before all alternate art exists, but the system must preserve this requirement for final presentation.
