// Generated from the campaign field relationship resolver. See scripts/visual-review/build-squadmate-samples.mjs.
export default {
  "choices": [
    {
      "id": "guide",
      "title": "Offer guidance",
      "detail": "Hear both sides and suggest a way forward. They may not be receptive."
    },
    {
      "id": "natural",
      "title": "Let them work it out",
      "detail": "Give the pair room to respond naturally. Existing tension can deepen."
    },
    {
      "id": "space",
      "title": "Refocus on the mission",
      "detail": "End the exchange without forcing a resolution. No relationship change."
    }
  ],
  "samples": {
    "banter": {
      "text": "Sumi Aven imitates the squad’s overly formal mission briefing. Yuzu Kaji starts laughing and adds a line of their own.",
      "reads": [
        {
          "from": "sumi",
          "to": "yuzu",
          "overall": "Unproven teammates",
          "trust": "Unproven",
          "friction": "Easy"
        },
        {
          "from": "yuzu",
          "to": "sumi",
          "overall": "Unproven teammates",
          "trust": "Unproven",
          "friction": "Easy"
        }
      ],
      "outcomes": {
        "guide": {
          "text": "Sumi Aven listens to your suggestion and acknowledges Yuzu Kaji’s part in the task. The exchange ends more respectfully.",
          "changes": [
            {
              "from": "sumi",
              "to": "yuzu",
              "stats": [
                {
                  "key": "trust",
                  "before": 28,
                  "after": 29
                },
                {
                  "key": "respect",
                  "before": 26,
                  "after": 30
                },
                {
                  "key": "familiarity",
                  "before": 10,
                  "after": 12
                }
              ]
            }
          ]
        },
        "natural": {
          "text": "The joke keeps going for a few steps. Sumi Aven and Yuzu Kaji now have something to laugh about together.",
          "changes": [
            {
              "from": "sumi",
              "to": "yuzu",
              "stats": [
                {
                  "key": "trust",
                  "before": 28,
                  "after": 30
                },
                {
                  "key": "respect",
                  "before": 26,
                  "after": 27
                },
                {
                  "key": "familiarity",
                  "before": 10,
                  "after": 14
                }
              ]
            },
            {
              "from": "yuzu",
              "to": "sumi",
              "stats": [
                {
                  "key": "trust",
                  "before": 28,
                  "after": 29
                },
                {
                  "key": "familiarity",
                  "before": 10,
                  "after": 11
                }
              ]
            }
          ]
        },
        "space": {
          "text": "The squad moves on. Sumi Aven and Yuzu Kaji leave the conversation unfinished. No relationship change.",
          "changes": []
        }
      }
    },
    "help": {
      "text": "Yuzu Kaji notices a strap coming loose on Sumi Aven’s pack and stops to secure it before anything falls out.",
      "reads": [
        {
          "from": "sumi",
          "to": "yuzu",
          "overall": "Unproven teammates",
          "trust": "Unproven",
          "friction": "Easy"
        },
        {
          "from": "yuzu",
          "to": "sumi",
          "overall": "Unproven teammates",
          "trust": "Unproven",
          "friction": "Easy"
        }
      ],
      "outcomes": {
        "guide": {
          "text": "Sumi Aven listens to your suggestion and acknowledges Yuzu Kaji’s part in the task. The exchange ends more respectfully.",
          "changes": [
            {
              "from": "sumi",
              "to": "yuzu",
              "stats": [
                {
                  "key": "trust",
                  "before": 28,
                  "after": 29
                },
                {
                  "key": "respect",
                  "before": 26,
                  "after": 30
                },
                {
                  "key": "familiarity",
                  "before": 10,
                  "after": 12
                }
              ]
            }
          ]
        },
        "natural": {
          "text": "Sumi Aven thanks Yuzu Kaji for catching the loose strap. It is a small reason to rely on them next time.",
          "changes": [
            {
              "from": "sumi",
              "to": "yuzu",
              "stats": [
                {
                  "key": "trust",
                  "before": 28,
                  "after": 32
                },
                {
                  "key": "respect",
                  "before": 26,
                  "after": 28
                },
                {
                  "key": "familiarity",
                  "before": 10,
                  "after": 12
                }
              ]
            }
          ]
        },
        "space": {
          "text": "The squad moves on. Sumi Aven and Yuzu Kaji leave the conversation unfinished. No relationship change.",
          "changes": []
        }
      }
    },
    "disagreement": {
      "text": "Sumi Aven questions how Yuzu Kaji handled the last task. The answer comes back sharper than expected.",
      "reads": [
        {
          "from": "sumi",
          "to": "yuzu",
          "overall": "Unproven teammates",
          "trust": "Unproven",
          "friction": "Strained"
        },
        {
          "from": "yuzu",
          "to": "sumi",
          "overall": "Unproven teammates",
          "trust": "Unproven",
          "friction": "Easy"
        }
      ],
      "outcomes": {
        "guide": {
          "text": "Sumi Aven hears you out but does not take the suggestion on board. The earlier tension is still unresolved. No relationship change.",
          "changes": []
        },
        "natural": {
          "text": "Neither backs down. Sumi Aven carries more resentment toward Yuzu Kaji into the next part of the mission.",
          "changes": [
            {
              "from": "sumi",
              "to": "yuzu",
              "stats": [
                {
                  "key": "trust",
                  "before": 28,
                  "after": 26
                },
                {
                  "key": "respect",
                  "before": 26,
                  "after": 25
                },
                {
                  "key": "rivalry",
                  "before": 10,
                  "after": 11
                },
                {
                  "key": "friction",
                  "before": 48,
                  "after": 52
                },
                {
                  "key": "familiarity",
                  "before": 10,
                  "after": 12
                }
              ]
            }
          ]
        },
        "space": {
          "text": "The squad moves on. Sumi Aven and Yuzu Kaji leave the conversation unfinished. No relationship change.",
          "changes": []
        }
      }
    }
  }
};
