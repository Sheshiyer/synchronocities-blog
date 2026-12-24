---
title: 'Graha Friendship Tables as Cellular Automata: Conway''s Game of Planets'
date: 2025-12-10T00:00:00.000Z
excerpt: The Vedic planetary friendship table read through a cellular-automaton analogy — a 9x9 grid of Friend, Neutral, and Enemy relations, and what would (and would not) follow if you iterated it like Conway's Game of Life.
featured_image: /cards/sync-graha-automata.webp
tags:
  - lorenz-kundli
  - graha
  - cellular-automata
  - vedic
  - cluster:lorenz-kundli
draft: false
revolution: 1
related_posts:
  - lorenz-kundli-system-index
article_mode: research-essay
entry_kind: essay
concepts:
  - lorenz kundli
  - graha
  - cellular automata
  - vedic
llm:
  cluster: lorenz-kundli
---

# Graha Friendship Tables as Cellular Automata: Conway's Game of Planets

`Runtime Version: 1.0.0`


> "Every relationship is a rule. Every rule produces a pattern. Every pattern reveals architecture."
> — house epigraph, written for this series

## The Mod 9 Matrix

In Vedic astrology, the nine grahas maintain a fixed matrix of relationships — friendships, enmities, and neutralities that determine how planetary energies interact within a birth chart. This is not personality typing. It is a rule set — though a static one: the tradition reads the table, it does not iterate it. What happens if you do iterate it is this essay's analogy, and the iteration is ours, not the tradition's.

The Graha friendship matrix is a 9x9 adjacency table where each cell contains one of three values: Friend (5), Neutral (4), or Enemy (0). The 5/4/0 encoding is this essay's chosen scoring of the three relations, not a quantity the tradition assigns; "constructive interference" is the analogy's gloss, not a measured field.

This matrix is my adapted composite — the classical Parāśari naisargika table doesn't carry Rahu/Ketu rows; I've extended it for the automaton. The code that follows is an encoding exercise: what the analogy looks like when built, not a mechanism the tradition runs.

```python
class GrahaMatrix:
    def __init__(self):
        self.planets = ['Sun', 'Moon', 'Mars', 'Mercury',
                        'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
        self.matrix = np.array([
            [5, 4, 5, 4, 5, 0, 0, 4, 4],  # Sun
            [4, 5, 4, 4, 4, 5, 0, 4, 4],  # Moon
            [5, 4, 5, 4, 5, 0, 0, 4, 4],  # Mars
            [5, 4, 4, 5, 4, 5, 4, 4, 4],  # Mercury
            [5, 4, 5, 4, 5, 0, 0, 4, 4],  # Jupiter
            [0, 5, 0, 5, 0, 5, 5, 4, 4],  # Venus
            [0, 0, 0, 4, 0, 5, 5, 4, 4],  # Saturn
            [4, 4, 4, 4, 4, 4, 4, 5, 5],  # Rahu
            [4, 4, 4, 4, 4, 4, 4, 5, 5],  # Ketu
        ])
```

Look at this matrix through a programmer's eyes. Sun and Mars are mutual friends (5,5). Sun and Saturn are mutual enemies (0,0). Mercury befriends everyone except the Moon. Rahu and Ketu maintain universal neutrality with a private mutual friendship. These are not random assignments — they are the tradition's relational judgements, and they can be drawn as a directed, weighted graph. "Topological" adds nothing here; graph is the honest word.

## From Matrix to Automaton

John Conway's Game of Life operates on a simple principle: each cell on a grid examines its neighbors, applies a fixed rule set, and determines its next state. A dead cell with exactly three live neighbors becomes alive (birth). A live cell with two or three live neighbors survives. All other cells die.

The Graha friendship matrix can be *given* analogous rules, if we choose to build them: treat each planet's row as a neighbourhood response function — friendship as survival, neutrality as stasis, enmity as death. That mapping is a design decision, stated here so it can be argued with.

```python
class PlanetaryAutomata:
    def __init__(self, graha_matrix):
        self.matrix = graha_matrix
        self.rules = self._derive_rules()

    def _derive_rules(self):
        rules = {}
        for i, planet in enumerate(self.matrix.planets):
            neighborhood = self.matrix.matrix[i]
            rules[planet] = {
                'survive': np.where(neighborhood >= 4)[0],
                'birth': np.where(neighborhood == 5)[0]
            }
        return rules
```

If you place planets in houses and apply these invented rules iteratively, patterns emerge — in the model. Whether friendly planets in adjacent houses amplify anything in a life is a traditional interpretive claim, not a consequence of the iteration. The chart, in the tradition, is a snapshot read by rules; the automaton frozen at a generation is our picture of it, not its mechanism.

## Emergent Complexity from Simple Rules

The profound insight of cellular automata research — demonstrated by Stephen Wolfram's exhaustive classification — is that simple local rules produce complex global behavior. Rule 110, one of the simplest one-dimensional cellular automata, is Turing complete. The universe's computational capacity emerges from the simplest possible interactions.

The Graha friendship matrix invites a similar thought, at lower strength. Nine planets, three relationship types, a fixed table: the combinatorial space of charts is large, and simple local relations do combine into configurations no one enumerated in advance. That is a resemblance to automata, not identical behaviour — nothing in the tradition evolves generation by generation.

```python
def evolve_planetary_state(current_state, rules, steps=1):
    state = current_state.copy()
    for _ in range(steps):
        new_state = np.zeros_like(state)
        for i in range(len(state)):
            neighbors = get_neighbor_values(state, i)
            new_state[i] = apply_rules(state[i], neighbors, rules)
    return new_state
```

This is how Conway's Life works, and the picture it lends is vivid: yogas *as if* still lifes, dasha cycles *as if* oscillators, transits *as if* gliders crossing the house grid. Kept as labelled analogy, the picture organises attention. Asserted as mechanism, it claims an iteration the tradition never performs.

## The Asymmetry Problem

One detail that separates the Graha matrix from naive cellular automata: the friendship relationships are not always symmetric. Mercury considers Venus a friend, and Venus considers Mercury a friend — symmetric. But the Sun considers Saturn an enemy, while Saturn considers the Sun merely neutral in some classical texts. This asymmetry introduces directional dynamics that standard cellular automata lack.

In computational terms, the honest object is a directed, weighted graph: each edge carries a direction and a weight, and the reading depends on which planet is observer and which observed. That asymmetry is genuinely in the tradition, and it is the strongest thing in this essay — relational judgement, not relational computation.

## Pattern Stability and Field Coherence

If the invented iteration were run, some configurations would settle and others cycle — properties of our rules, to be checked in the model before being believed. Raj Yogas and Dhana Yogas are traditional judgements of combination, not equilibria anyone has shown to persist under iteration, and "attractor" should not be borrowed for them without that work.

In the invented iteration, other configurations would oscillate — cycling between constructive and destructive phases in the model. That a life's periodic challenges correspond to such cycles is the analogy's suggestion, to be checked against a dated record rather than assumed. Bounded oscillation in a rule set is a property of the rules; bounded chaos in a life is a different claim.

Still other configurations are read traditionally as difficult — enemy relationships dominating the judgement, lives marked by transition and upheaval. The automaton's rules predict nothing about such a life until someone shows the iteration tracks outcomes better than chance.

## Reading the Source Code

The Graha friendship matrix is a lookup table. They called the larger art Jyotish — the science of light. Reading the table as an automaton's rule set is a modern analogy: rules, a grid, neighbours. The evolution through generations, and the emergent complexity, belong to the analogy until demonstrated otherwise.

When you study a birth chart, you may *picture* an initial configuration; transits and dashas, pictured the same way, become the automaton's later generations. The language is different, and so — on present evidence — is the mathematics. The picture is kept for what it helps you notice: relation, direction, combination.

---

*Part of a series reading chart traditions through mathematical analogies — parallels held as parallels, differences intact.*
