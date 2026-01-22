C'est un excellent exemple pour comprendre comment Stormworks sauvegarde ses microcontrôleurs. Le fichier XML fonctionne comme une base de données relationnelle simple, reliant des composants par des identifiants (ID).

Voici une explication détaillée de la structure du fichier `test.xml` en le comparant directement avec votre image.

### 1. La Racine : `<microprocessor>`

C'est l'enveloppe globale.

* **Attributs :** `name="Microcontroller"`, `width="2"`, `length="2"`. Cela définit les propriétés physiques du bloc que vous placez sur votre véhicule (un bloc 2x2).
* **`symX` attributes :** Ces nombres étranges (`sym0`, `sym1`...) définissent l'icône visuelle dessinée sur le microcontrôleur dans le jeu (le dessin des circuits sur le dessus du bloc).

---

### 2. Les Connexions Extérieures : `<nodes>`

Cette section définit les cercles de connexion (les "nodes") qui apparaissent physiquement à l'extérieur du bloc 2x2.

Dans votre fichier, il y a 4 nœuds (`<n>`), ce qui correspond aux 4 ronds colorés aux extrémités de votre logique :

* **`id="1"`** : L'entrée On/Off (Rouge, en haut à gauche).
* **`id="2"`** : L'entrée Number (Verte, au milieu à gauche).
* **`id="3"`** : La sortie Composite (Violette, en bas à droite).
* **`id="4"`** : La sortie On/Off (Rouge, en haut à droite).

*Notez que `component_id` fait le lien entre ce nœud physique et le composant logique à l'intérieur de l'éditeur.*

---

### 3. La Logique Interne : `<group>`

C'est ici que toute la logique visible sur votre image est stockée. Elle est divisée en deux catégories principales : les composants logiques purs et les "ponts" (inputs/outputs).

#### A. `<components_bridge>` (Les Entrées/Sorties dans l'éditeur)

Ce sont les blocs "Input" et "Output" que vous voyez aux extrémités gauche et droite de votre image. Ils font le pont entre l'extérieur et l'intérieur.

* **Objet ID 1 (`<c>` simple)** : C'est le bloc **Input (on/off)** en haut à gauche.
* **Objet ID 3 (`type="2"`)** : C'est le bloc **Input (number)** en milieu à gauche.
* **Objet ID 8 (`type="1"`)** : C'est le bloc **Output (on/off)** en haut à droite.
* **Objet ID 6 (`type="5"`)** : C'est le bloc **Output (composite)** en bas à droite.

#### B. `<components>` (Les Blocs Logiques)

Ce sont les blocs fonctionnels au centre de votre image. Stormworks utilise l'attribut `type` pour savoir de quel bloc il s'agit.

* **Objet ID 11 (`type="19"`) - Property Slider** :
Regardez les attributs : `min text="0"`, `max text="10"`, `int text="1"` (arrondi). C'est exactement votre bloc "Property Slider" en bas à gauche.
* **Objet ID 9 (`type="17"`) - Greater Than** :
C'est le comparateur. Il possède des entrées (nous verrons le câblage plus bas).
* **Objet ID 12 (`type="1"`) - AND** :
C'est la porte "AND" au centre.
* **Objet ID 13 (`type="41"`) - Composite Write** :
L'attribut `offset="1"` correspond au "Start Channel: 2" (car en programmation, l'offset 0 est le canal 1, donc l'offset 1 est le canal 2).

---

### 4. Le Câblage (Comment tout est relié)

C'est la partie la plus importante. Stormworks ne stocke pas des "fils", il stocke **"d'où vient l'information"**. Chaque composant liste ses sources via `in1`, `in2`, etc.

Analysons la chaîne logique de votre image via le XML :

**1. Le "Greater Than" (ID 9) :**
Dans le XML :

```xml
<object id="9">
    <in1 component_id="3"/>
    <in2 component_id="11"/>
</object>

```

* `in1` vient de l'ID 3 (L'Input Number).
* `in2` vient de l'ID 11 (Le Property Slider).
* *Cela correspond parfaitement aux fils verts sur l'image.*

**2. La Porte "AND" (ID 12) :**
Dans le XML :

```xml
<object id="12">
    <in1 component_id="1"/>
    <in2 component_id="9"/>
</object>

```

* `in1` vient de l'ID 1 (L'Input On/Off du haut).
* `in2` vient de l'ID 9 (La sortie du "Greater Than").
* *Cela correspond aux fils rouges entrant dans le bloc AND.*

**3. Le "Composite Write" (ID 13) :**
Dans le XML :

```xml
<object id="13">
    <in1 component_id="12"/>
</object>

```

* Il prend son signal de l'ID 12 (La porte AND).

**4. Les Sorties (Output) :**

* Le bloc de sortie On/Off (ID 8) a `<in1 component_id="12"/>` -> Il est relié directement à la porte AND.
* Le bloc de sortie Composite (ID 6) a `<in1 component_id="13"/>` -> Il est relié au Composite Write.

### 5. `<component_states>`

Cette section, située à la fin, sert souvent à sauvegarder l'état actuel ou les configurations spécifiques des composants s'ils sont modifiables (comme la valeur actuelle du slider ou les réglages d'un PID). Dans votre fichier, elle répète essentiellement les définitions des composants pour s'assurer que les réglages (comme `min="0"` du slider) sont bien conservés.

### Résumé de la structure

1. **Microprocessor** : Propriétés physiques du bloc.
2. **Nodes** : Les broches externes.
3. **Components Bridge** : Les ports d'entrée/sortie dans le schéma logique.
4. **Components** : Les portes logiques (AND, Math, Slider).
5. **Connections (`inX`)** : Chaque bloc déclare quel ID est branché sur son entrée.