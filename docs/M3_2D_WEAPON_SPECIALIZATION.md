# M3.2D — Per-Weapon Familiarity

## Locked rule
Owning/equipping a weapon grants **access**, not skill.

Weapon Arts resolve against the familiarity for the specific weapon being used rather than a character's strongest generic Ninja Tool score.

Current mapping:

- Kunai Throw → **Kunai** familiarity
- Shuriken Toss → **Shuriken** familiarity
- Senbon Throw → **Senbon** familiarity
- Basic Slash / Kenjutsu → **Blade** familiarity
- Staff Strike → **Staff** familiarity

A Genin may therefore be naturally comfortable with senbon while being poor with a sword, or vice versa. Equipping an unfamiliar weapon remains allowed; it simply performs according to that ninja's actual familiarity.

## Genin
The generator already stores separate hidden familiarity values for Kunai, Shuriken, Senbon, Wire, Explosive Tags, Blade, and Staff. M3.2D now uses the matching value for the five currently implemented basic Weapon Arts.

These exact hidden values are **not** displayed directly in the ordinary combat UI. Their effect can be experienced through performance and can later be discovered/assessed through training.

## Player Jonin
The Jonin receives professional baseline familiarity by weapon family rather than being equally perfect with every weapon.

Prototype biases:

- **Ninja Tools** specialty strongly improves Kunai, Shuriken, and Senbon handling and gives a smaller bump to Blade/Staff.
- Primary or secondary **Taijutsu** improves Blade and Staff handling.

These are prototype numbers and should be balanced later.

## Combat presentation
Move Details names the weapon skill used by a Weapon Art. The active-unit panel and Action Preview show the equipped gear by item name (for example, **Field Sword** or **Standard Kunai Pouch**) rather than only capability tags.

## Future growth
Weapon familiarity should eventually increase through:

- Tool Practice / weapon-specific drills
- actual field use
- NPC weapon instructors
- specialist quests
- scroll/manual study where appropriate
- rare breakthroughs or traits such as Weapon Prodigy

Weapon familiarity is separate from **jutsu proficiency**. Familiarity represents comfort with the physical weapon family; proficiency represents mastery of an individual learned technique.
